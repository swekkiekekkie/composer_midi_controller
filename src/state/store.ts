/**
 * The app's state: the song, which lane is focused, what's selected, and undo history.
 *
 * Built on Zustand's vanilla store so the audio transport can read the song without React.
 * Every change to a lane goes through `changeLane`, which records it for undo. Song-wide
 * settings (name, tempo, swing, key, lens) and mute aren't part of any lane's history.
 *
 * `songId` is the open song's place in the library (library.ts). Loading another song resets
 * the focus, selection and undo history: undo doesn't carry across songs.
 */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { createLane, createSong } from '../engine/model/song';
import type { Tick } from '../engine/model/time';
import type { Clash } from '../engine/analysis/apply';
import { currentPattern, type ChordRef, type Id, type Lane, type Note, type LaneFunction, type Song, type SongKey, type Swing } from '../engine/model/types';
import { LENS_SOURCE, rollLane, sameNotes, skeleton, type RhythmSource } from '../engine/generators/generate';
import { newSeed, seeded } from '../engine/generators/random';
import { withPattern } from '../engine/model/notes';
import { record, redo, undo, type History } from './history';
import { addRoll, type Rolls } from './rolls';

export type Selection =
  | { kind: 'notes'; laneId: Id; noteIds: Id[] }
  | { kind: 'span'; laneId: Id; start: Tick; end: Tick }
  /** A span of the analysed chords lane, in ticks of the song cycle (Flow 4). */
  | { kind: 'analysis'; start: Tick; end: Tick };

/**
 * Notes marked after an edit through the analysed chords lane, waiting for you to choose:
 * nearest chord tone, keep, or redo the span (FR-A5).
 */
export interface PendingClashes {
  chord: ChordRef;
  start: Tick;
  end: Tick;
  clashes: Clash[];
}

export interface AppState {
  /** The open song's id in the library. */
  songId: string;
  song: Song;
  focusedLaneId: Id | null;
  selection: Selection | null;
  history: History;
  pendingClashes: PendingClashes | null;
  /** Colour notes by how they fit the harmony (FR-A6). A view setting: not saved, not undone. */
  showFit: boolean;
  /**
   * Whether the analysed chords lane (and note colours) are shown. Off by default: the analysis
   * is a tool you open, not something always in view. Remembered in this browser.
   */
  showAnalysis: boolean;
  /** Lanes whose rhythm tools are open (M3). Closed by default, so a lane is just its notes. */
  toolsOpen: Record<Id, boolean>;
  /** Where each pitched lane's re-rolls take their rhythm from (M3). Not saved. */
  rhythmSources: Record<Id, RhythmSource>;
  /** Each lane's recent rolls (FR-T3). */
  rolls: Rolls;

  loadSong: (song: Song, songId: string) => void;
  renameSong: (name: string) => void;
  setTempo: (tempo: number) => void;
  setSwing: (swing: Swing) => void;
  setKey: (key: SongKey | null) => void;
  setLens: (lensId: string | null) => void;

  addLane: (fn: LaneFunction) => void;
  /** Mute or unmute a lane. Not recorded for undo: it changes what you hear, not the music. */
  setLaneMuted: (laneId: Id, muted: boolean) => void;
  removeLane: (laneId: Id) => void;
  focusLane: (laneId: Id) => void;
  /** Apply an edit to one lane, recorded for undo. */
  changeLane: (laneId: Id, edit: (lane: Lane) => Lane) => void;
  undoLane: (laneId: Id) => void;
  redoLane: (laneId: Id) => void;

  select: (selection: Selection | null) => void;
  setPendingClashes: (pending: PendingClashes | null) => void;
  setShowFit: (show: boolean) => void;

  setShowAnalysis: (show: boolean) => void;
  setToolsOpen: (laneId: Id, open: boolean) => void;
  setRhythmSource: (laneId: Id, source: RhythmSource) => void;
  /** Re-roll a lane (R9): new notes straight away, undoable, and added to its rolls. */
  reroll: (laneId: Id) => void;
  /** Go back to one of the lane's recent rolls. Undoable like any edit. */
  pickRoll: (laneId: Id, index: number) => void;
  /** A skeleton from the chords for a lead or bass lane (FR-T5). */
  makeSkeleton: (laneId: Id) => void;
}

/**
 * A roll that sounds different from what's there and from the lane's recent rolls, if one
 * turns up within a few tries.
 */
function freshRoll(song: Song, laneId: Id, source: RhythmSource, recent: Note[][]): Lane {
  const avoid = [currentPattern(song.lanes.find((l) => l.id === laneId)!).notes, ...recent];
  const seen = (lane: Lane) => avoid.some((notes) => sameNotes(currentPattern(lane).notes, notes));
  let rolled = rollLane(song, laneId, source, seeded(newSeed()));
  for (let i = 0; i < 16 && seen(rolled); i++) rolled = rollLane(song, laneId, source, seeded(newSeed()));
  return rolled;
}

const ANALYSIS_KEY = 'composer.view.analysis';

function savedShowAnalysis(): boolean {
  try {
    return globalThis.localStorage?.getItem(ANALYSIS_KEY) === '1';
  } catch {
    return false;
  }
}

/** The lane a selection belongs to, or null for a span of the analysed chords lane. */
export function selectionLane(selection: Selection | null): Id | null {
  return selection && selection.kind !== 'analysis' ? selection.laneId : null;
}

function replaceLane(song: Song, lane: Lane): Song {
  return { ...song, lanes: song.lanes.map((l) => (l.id === lane.id ? lane : l)) };
}

export function createAppStore(initial: Song = createSong(), initialId = 'unsaved') {
  return createStore<AppState>()((set, get) => ({
    songId: initialId,
    song: initial,
    focusedLaneId: initial.lanes[0]?.id ?? null,
    selection: null,
    history: {},
    pendingClashes: null,
    showFit: true,
    showAnalysis: savedShowAnalysis(),
    toolsOpen: {},
    rhythmSources: {},
    rolls: {},

    loadSong: (song, songId) =>
      set({
        songId,
        song,
        focusedLaneId: song.lanes[0]?.id ?? null,
        selection: null,
        history: {},
        pendingClashes: null,
        toolsOpen: {},
        rhythmSources: {},
        rolls: {},
      }),
    renameSong: (name) => {
      const trimmed = name.trim();
      if (trimmed) set((s) => ({ song: { ...s.song, name: trimmed } }));
    },
    setTempo: (tempo) => set((s) => ({ song: { ...s.song, tempo: Math.min(300, Math.max(30, tempo)) } })),
    setSwing: (swing) => set((s) => ({ song: { ...s.song, swing } })),
    setKey: (key) => set((s) => ({ song: { ...s.song, key } })),
    setLens: (lensId) => set((s) => ({ song: { ...s.song, lensId } })),

    addLane: (fn) =>
      set((s) => {
        const lane = createLane(s.song, fn);
        return { song: { ...s.song, lanes: [...s.song.lanes, lane] }, focusedLaneId: lane.id, selection: null };
      }),

    setLaneMuted: (laneId, muted) =>
      set((s) => ({ song: { ...s.song, lanes: s.song.lanes.map((l) => (l.id === laneId ? { ...l, muted } : l)) } })),

    removeLane: (laneId) =>
      set((s) => {
        const lanes = s.song.lanes.filter((l) => l.id !== laneId);
        const history = { ...s.history };
        delete history[laneId];
        const rolls = { ...s.rolls };
        delete rolls[laneId];
        return {
          song: { ...s.song, lanes },
          history,
          rolls,
          focusedLaneId: s.focusedLaneId === laneId ? (lanes[0]?.id ?? null) : s.focusedLaneId,
          selection: selectionLane(s.selection) === laneId ? null : s.selection,
        };
      }),

    focusLane: (laneId) =>
      set((s) => ({ focusedLaneId: laneId, selection: selectionLane(s.selection) === laneId ? s.selection : null })),

    changeLane: (laneId, edit) => {
      const before = get().song.lanes.find((l) => l.id === laneId);
      if (!before) return;
      const after = edit(before);
      if (after === before) return;
      set((s) => ({ song: replaceLane(s.song, after), history: record(s.history, before) }));
    },

    undoLane: (laneId) => {
      const current = get().song.lanes.find((l) => l.id === laneId);
      const result = current && undo(get().history, current);
      if (result) set((s) => ({ song: replaceLane(s.song, result.lane), history: result.history, selection: null }));
    },

    redoLane: (laneId) => {
      const current = get().song.lanes.find((l) => l.id === laneId);
      const result = current && redo(get().history, current);
      if (result) set((s) => ({ song: replaceLane(s.song, result.lane), history: result.history, selection: null }));
    },

    select: (selection) => set({ selection }),
    setPendingClashes: (pendingClashes) => set({ pendingClashes }),
    setShowFit: (showFit) => set({ showFit }),

    setShowAnalysis: (showAnalysis) => {
      try {
        globalThis.localStorage?.setItem(ANALYSIS_KEY, showAnalysis ? '1' : '0');
      } catch {
        // Not remembered; it still switches for this session.
      }
      set({ showAnalysis, selection: !showAnalysis && get().selection?.kind === 'analysis' ? null : get().selection });
    },
    setToolsOpen: (laneId, open) => set((s) => ({ toolsOpen: { ...s.toolsOpen, [laneId]: open } })),

    setRhythmSource: (laneId, source) => set((s) => ({ rhythmSources: { ...s.rhythmSources, [laneId]: source } })),

    reroll: (laneId) => {
      const { song, rhythmSources, rolls } = get();
      if (!song.lanes.some((l) => l.id === laneId)) return;
      const rolled = freshRoll(song, laneId, rhythmSources[laneId] ?? LENS_SOURCE, rolls[laneId] ?? []);
      get().changeLane(laneId, () => rolled);
      set((s) => ({ rolls: addRoll(s.rolls, laneId, currentPattern(rolled).notes) }));
    },

    pickRoll: (laneId, index) => {
      const notes = get().rolls[laneId]?.[index];
      if (notes) get().changeLane(laneId, (l) => withPattern(l, (p) => ({ ...p, notes })));
    },

    makeSkeleton: (laneId) => {
      const { song } = get();
      if (!song.lanes.some((l) => l.id === laneId)) return;
      const built = skeleton(song, laneId, null);
      get().changeLane(laneId, () => built);
      set((s) => ({ rolls: addRoll(s.rolls, laneId, currentPattern(built).notes) }));
    },
  }));
}

export type AppStore = ReturnType<typeof createAppStore>;

/** The one store the app uses. Created in main.tsx after loading the saved song. */
let appStore: AppStore | null = null;

export function initAppStore(song: Song, songId: string): AppStore {
  appStore = createAppStore(song, songId);
  return appStore;
}

export function getAppStore(): AppStore {
  if (!appStore) throw new Error('Store not initialised');
  return appStore;
}

export function useApp<T>(selector: (state: AppState) => T): T {
  return useStore(getAppStore(), selector);
}
