/**
 * The app's state: the song, which lane is focused, what's selected, undo history, and the idea
 * being previewed.
 *
 * Built on Zustand's vanilla store so the audio transport can read the song without React.
 * Every change to a lane goes through `changeLane`, which records it for undo, one history for the song (history.ts, D61).
 * Choosing, cloning or removing patterns and scenes isn't undone: a clone is itself the way back. Song-wide
 * settings (name, tempo, swing, key, lens) and mute aren't part of any lane's history.
 *
 * A scene owns its cells (a pattern and a mute flag per lane); the lanes' `currentPatternId` and `muted` are
 * the projection of the edited scene's cell. Only engine/model/scenes.ts writes them, so go through it.
 *
 * A previewed idea (R1 in the redesign) lives next to the song, never in it: it's drawn as ghost
 * notes and played, but not saved or undone, until you keep it. Editing anything drops it, since
 * it was worked out from the song as it was. Selecting something else in the lane keeps it, worked
 * out again for what's selected. `heardSong` is what playback plays.
 *
 * `songId` is the open song's place in the library (library.ts). Loading another song resets
 * the focus, selection and undo history: undo doesn't carry across songs.
 */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { ideaElsewhere } from '../engine/ideas/ideas';
import { notesScope, wholeLane } from '../engine/ideas/scope';
import type { Idea, OpenVariations, Scope } from '../engine/ideas/types';
import { createLane, createSong } from '../engine/model/song';
import { clipRanges, type Range } from '../engine/model/ranges';
import { currentPattern, patternTicks, type Id, type Lane, type LaneFunction, type Song, type SongKey, type Swing } from '../engine/model/types';
import { addLaneTo, addPattern, clonePattern, removeLaneFrom, removePattern, setCell } from '../engine/model/scenes';
import type { Midi } from '../engine/theory/pitch';
import { clampVolume } from '../engine/sound/mix';
import { EMPTY_HISTORY, forget, record, redo, undo, type History, type Moved } from './history';

export type Selection =
  | { kind: 'notes'; laneId: Id; noteIds: Id[] }
  /** Some beats of a lane's pattern, in one or more stretches, and for drums optionally only some rows. */
  | { kind: 'span'; laneId: Id; ranges: Range[]; rows?: Midi[] };

/** The song's tempo and swing before you tried a genre's usual ones, to put back. */
export type FeelBefore = Pick<Song, 'tempo' | 'swing'>;

export interface AppState {
  /** The open song's id in the library. */
  songId: string;
  song: Song;
  focusedLaneId: Id | null;
  selection: Selection | null;
  history: History;
  /**
   * Colour notes by how they fit the chords (FR-A6). Off by default and remembered in this
   * browser: it's about how you like to look at notes, not about the song.
   */
  noteColours: boolean;
  /** The lane the Ideas panel is open for, and what it's about. */
  ideas: { laneId: Id; scope: Scope } | null;
  /** The lane whose Sound panel is open (Flow 15). Only one panel at a time: this or Ideas. */
  soundPanel: Id | null;
  preview: { laneId: Id; idea: Idea } | null;
  /**
   * Which tab, and so what Play does (D81): the Scene tab edits one scene and loops it, the Song tab edits
   * the song and plays it. Remembered in this browser, not part of the song.
   */
  view: 'scene' | 'song';
  /** The variations opened with "More like this", per lane, so they stay in the list. */
  variations: Record<Id, OpenVariations>;
  feelBefore: FeelBefore | null;

  loadSong: (song: Song, songId: string) => void;
  renameSong: (name: string) => void;
  setTempo: (tempo: number) => void;
  setSwing: (swing: Swing) => void;
  setKey: (key: SongKey | null) => void;
  setLens: (lensId: string | null) => void;
  /** Set a genre's usual tempo and swing, remembering yours. */
  tryFeel: (feel: FeelBefore) => void;
  restoreFeel: () => void;

  addLane: (fn: LaneFunction) => void;
  /** Mute or unmute a lane in the edited scene (that is what a rest is). Not recorded for undo. */
  setLaneMuted: (laneId: Id, muted: boolean) => void;
  /** The lane's fader position 0-100, or undefined for the lane's default. Not undoable, like muting. */
  setLaneVolume: (laneId: Id, volume: number | undefined) => void;
  removeLane: (laneId: Id) => void;
  focusLane: (laneId: Id) => void;
  /** No lane focused, nothing selected, no panel open: the bottom bar says how to start (P11, D74). */
  unfocus: () => void;
  /** Apply an edit to one lane, recorded for undo. */
  /** `group`: edits of one kind in a row (dragging one slider) are one undo step. */
  changeLane: (laneId: Id, edit: (lane: Lane) => Lane, group?: string) => void;
  /** The Sound panel for this lane (Flow 15), in the Ideas panel's place. */
  openSound: (laneId: Id) => void;
  closeSound: () => void;
  /** Take back the last edit anywhere in the song, and show where it was (D61). */
  undo: () => void;
  redo: () => void;

  /** Play another pattern of the lane in the edited scene. */
  choosePattern: (laneId: Id, patternId: Id) => void;
  /** Copy the current pattern and go on with the copy (D10). */
  cloneLanePattern: (laneId: Id) => void;
  /** An empty pattern, as long as the current one. */
  newPattern: (laneId: Id) => void;
  deletePattern: (laneId: Id, patternId: Id) => void;
  renamePattern: (laneId: Id, patternId: Id, name: string) => void;
  /** Change scenes. Any idea being tried is dropped. */
  changeScenes: (edit: (song: Song) => Song) => void;
  setView: (view: AppState['view']) => void;

  select: (selection: Selection | null) => void;
  setNoteColours: (on: boolean) => void;

  /** Open the Ideas panel for what's selected in the lane, or the whole lane. */
  openIdeas: (laneId: Id) => void;
  /** Close it, dropping the preview. */
  closeIdeas: () => void;
  /** Preview an idea, or none to go back to how it is. */
  setPreview: (idea: Idea | null) => void;
  /** Put the previewed idea in the song, or in a clone of the pattern, which leaves the original as it was. Closes the panel. */
  keepPreview: (onClone?: boolean) => void;
  openVariations: (laneId: Id, ideaId: string, count: number) => void;
}

const COLOURS_KEY = 'composer.view.noteColours';
const VIEW_KEY = 'composer.view.screen';

function savedView(): AppState['view'] {
  try {
    return globalThis.localStorage?.getItem(VIEW_KEY) === 'song' ? 'song' : 'scene'; // 'lanes' (before D81) and anything else is the Scene tab
  } catch {
    return 'scene';
  }
}

function savedNoteColours(): boolean {
  try {
    return globalThis.localStorage?.getItem(COLOURS_KEY) === '1';
  } catch {
    return false;
  }
}

/** What an idea would be about: what you selected in this lane, or all of it. */
/** What Ideas acts on for a lane: the selection in it, or its whole pattern. */
export function scopeOf(lane: Lane, selection: Selection | null): Scope {
  if (selection?.laneId !== lane.id) return wholeLane(lane);
  if (selection.kind === 'notes') return notesScope(lane, selection.noteIds) ?? wholeLane(lane);
  const ranges = clipRanges(selection.ranges, 0, patternTicks(currentPattern(lane)));
  if (ranges.length === 0) return wholeLane(lane);
  return selection.rows ? { ranges, rows: selection.rows } : { ranges };
}

const sameSelection = (a: Selection | null, b: Selection | null) => JSON.stringify(a) === JSON.stringify(b);

/** The song as it sounds: with the previewed idea in place. */
export function heardSong(state: Pick<AppState, 'song' | 'preview'>): Song {
  const { song, preview } = state;
  if (!preview) return song;
  return { ...song, lanes: song.lanes.map((l) => (l.id === preview.laneId ? { ...l, patterns: preview.idea.lane.patterns } : l)) };
}

/** After another pattern comes up in a lane: nothing's selected, and an open Ideas panel goes on with it. */
function onOtherPattern(s: AppState, song: Song, laneId: Id): Partial<AppState> {
  const lane = song.lanes.find((l) => l.id === laneId)!;
  const selection = s.selection?.laneId === lane.id ? null : s.selection;
  if (s.ideas?.laneId !== lane.id) return { selection };
  const scope = wholeLane(lane);
  return { selection, ideas: { laneId: lane.id, scope }, preview: s.preview && { laneId: lane.id, idea: ideaElsewhere(song, lane, scope, s.variations[lane.id] ?? {}, s.preview.idea) } };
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
    history: EMPTY_HISTORY,
    noteColours: savedNoteColours(),
    ideas: null,
    soundPanel: null,
    preview: null,
    view: savedView(),
    variations: {},
    feelBefore: null,

    loadSong: (song, songId) =>
      set({
        songId,
        song,
        focusedLaneId: song.lanes[0]?.id ?? null,
        selection: null,
        history: EMPTY_HISTORY,
        ideas: null,
        soundPanel: null,
        preview: null,
        variations: {},
        feelBefore: null,
      }),
    renameSong: (name) => {
      const trimmed = name.trim();
      if (trimmed) set((s) => ({ song: { ...s.song, name: trimmed } }));
    },
    setTempo: (tempo) => set((s) => ({ song: { ...s.song, tempo: Math.min(300, Math.max(30, tempo)) } })),
    setSwing: (swing) => set((s) => ({ song: { ...s.song, swing } })),
    setKey: (key) => set((s) => ({ song: { ...s.song, key }, preview: null })),
    setLens: (lensId) => set((s) => ({ song: { ...s.song, lensId }, preview: null, variations: {} })),
    tryFeel: ({ tempo, swing }) =>
      set((s) => ({ song: { ...s.song, tempo, swing }, feelBefore: s.feelBefore ?? { tempo: s.song.tempo, swing: s.song.swing } })),
    restoreFeel: () => set((s) => (s.feelBefore ? { song: { ...s.song, ...s.feelBefore }, feelBefore: null } : {})),

    addLane: (fn) =>
      set((s) => {
        const lane = createLane(s.song, fn); // plays in this scene, and is muted in the others
        return { song: addLaneTo(s.song, lane), focusedLaneId: lane.id, selection: null, ideas: null, preview: null };
      }),

    setLaneMuted: (laneId, muted) =>
      set((s) => ({ song: setCell(s.song, s.song.currentSceneId, laneId, { muted }) })),

    setLaneVolume: (laneId, volume) =>
      set((s) => ({
        song: {
          ...s.song,
          lanes: s.song.lanes.map((l) => {
            if (l.id !== laneId) return l;
            const { volume: _old, ...rest } = l;
            return volume === undefined ? rest : { ...rest, volume: clampVolume(volume) };
          }),
        },
      })),

    removeLane: (laneId) =>
      set((s) => {
        const song = removeLaneFrom(s.song, laneId);
        const lanes = song.lanes;
        const history = forget(s.history, laneId);
        return {
          song,
          history,
          focusedLaneId: s.focusedLaneId === laneId ? (lanes[0]?.id ?? null) : s.focusedLaneId,
          selection: s.selection?.laneId === laneId ? null : s.selection,
          ideas: s.ideas?.laneId === laneId ? null : s.ideas,
          soundPanel: s.soundPanel === laneId ? null : s.soundPanel,
          preview: null,
        };
      }),

    unfocus: () => set({ focusedLaneId: null, selection: null, ideas: null, preview: null, soundPanel: null }),

    focusLane: (laneId) =>
      set((s) => ({
        focusedLaneId: laneId,
        selection: s.selection?.laneId === laneId ? s.selection : null,
        ...(s.ideas && s.ideas.laneId !== laneId ? { ideas: null, preview: null } : {}),
        ...(s.soundPanel && s.soundPanel !== laneId ? { soundPanel: null } : {}),
      })),

    changeLane: (laneId, edit, group) => {
      const before = get().song.lanes.find((l) => l.id === laneId);
      if (!before) return;
      const after = edit(before);
      if (after === before) return;
      set((s) => ({ song: replaceLane(s.song, after), history: record(s.history, before, after, group), preview: null }));
    },

    openSound: (laneId) => set({ soundPanel: laneId, focusedLaneId: laneId, ideas: null, preview: null }),
    closeSound: () => set({ soundPanel: null }),

    undo: () => {
      const moved = undo(get().history, get().song);
      if (moved) set((s) => shown(s, moved));
    },

    redo: () => {
      const moved = redo(get().history, get().song);
      if (moved) set((s) => shown(s, moved));
    },

    choosePattern: (laneId, patternId) =>
      set((s) => {
        const song = setCell(s.song, s.song.currentSceneId, laneId, { patternId });
        if (song === s.song) return {};
        const changed = song.lanes.find((l) => l.id === laneId)!.currentPatternId !== s.song.lanes.find((l) => l.id === laneId)!.currentPatternId;
        return { song, ...(changed ? onOtherPattern(s, song, laneId) : {}) };
      }),
    cloneLanePattern: (laneId) =>
      set((s) => {
        if (!s.song.lanes.some((l) => l.id === laneId)) return {};
        const song = clonePattern(s.song, laneId);
        return { song, focusedLaneId: laneId, ...onOtherPattern(s, song, laneId) };
      }),
    newPattern: (laneId) =>
      set((s) => {
        const before = s.song.lanes.find((l) => l.id === laneId);
        if (!before) return {};
        const song = addPattern(s.song, laneId, { lengthBars: currentPattern(before).lengthBars, notes: [], chordSpans: [] });
        return { song, ...onOtherPattern(s, song, laneId) };
      }),
    deletePattern: (laneId, patternId) =>
      set((s) => {
        const before = s.song.lanes.find((l) => l.id === laneId);
        const song = removePattern(s.song, laneId, patternId);
        if (!before || song === s.song) return {};
        const history = forget(s.history, laneId, patternId);
        const changed = song.lanes.find((l) => l.id === laneId)!.currentPatternId !== before.currentPatternId;
        return { song, history, ...(changed ? onOtherPattern(s, song, laneId) : {}) };
      }),
    renamePattern: (laneId, patternId, name) => {
      const trimmed = name.trim().slice(0, 12);
      if (trimmed) set((s) => ({ song: { ...s.song, lanes: s.song.lanes.map((l) => (l.id === laneId ? { ...l, patterns: l.patterns.map((p) => (p.id === patternId ? { ...p, name: trimmed } : p)) } : l)) } }));
    },
    changeScenes: (edit) =>
      set((s) => {
        const song = edit(s.song);
        if (song === s.song) return {};
        // Notes you selected belong to the pattern that was there.
        const changed = song.lanes.some((l) => l.currentPatternId !== s.song.lanes.find((o) => o.id === l.id)?.currentPatternId);
        return { song, ...(changed ? { selection: null, ideas: null, preview: null } : {}) };
      }),

    setView: (view) => {
      try {
        globalThis.localStorage?.setItem(VIEW_KEY, view);
      } catch {
        // not remembered; fine
      }
      set({ view, selection: null, ideas: null, soundPanel: null, preview: null });
    },

    select: (selection) =>
      set((s) => {
        if (sameSelection(s.selection, selection)) return {}; // dragging within one beat
        const lane = s.ideas && s.song.lanes.find((l) => l.id === s.ideas!.laneId);
        if (!lane) return { selection };
        // With the panel open, it follows what you select in its lane.
        if (selection && selection.laneId !== lane.id) return { selection, ideas: null, preview: null };
        // The idea you were trying stays, now for what you've selected.
        const scope = scopeOf(lane, selection);
        const preview = s.preview && { laneId: lane.id, idea: ideaElsewhere(s.song, lane, scope, s.variations[lane.id] ?? {}, s.preview.idea) };
        return { selection, ideas: { laneId: lane.id, scope }, preview };
      }),
    setNoteColours: (noteColours) => {
      try {
        globalThis.localStorage?.setItem(COLOURS_KEY, noteColours ? '1' : '0');
      } catch {
        // Not remembered; it still switches for this session.
      }
      set({ noteColours });
    },

    openIdeas: (laneId) => {
      const lane = get().song.lanes.find((l) => l.id === laneId);
      if (!lane) return;
      get().focusLane(laneId);
      set((s) => ({ ideas: { laneId, scope: scopeOf(lane, s.selection) }, soundPanel: null, preview: null }));
    },
    closeIdeas: () => set({ ideas: null, preview: null }),
    setPreview: (idea) => set((s) => ({ preview: s.ideas && idea && !idea.unavailable ? { laneId: s.ideas.laneId, idea } : null })),
    keepPreview: (onClone = false) => {
      const { preview, selection, song } = get();
      if (!preview || preview.idea.current) return; // nothing to keep
      const before = song.lanes.find((l) => l.id === preview.laneId);
      if (!before) return;
      if (onClone) {
        set((s) => ({ song: clonePattern(s.song, before.id, currentPattern(preview.idea.lane)), selection: null, ideas: null, preview: null }));
        return;
      }
      get().changeLane(preview.laneId, (l) => ({ ...l, patterns: preview.idea.lane.patterns }));
      // Selected notes were replaced: select the ones that took their place.
      const old = new Set(currentPattern(before).notes.map((n) => n.id));
      const noteIds = currentPattern(preview.idea.lane).notes.filter((n) => !old.has(n.id)).map((n) => n.id);
      const replaced = selection?.kind === 'notes' && selection.laneId === preview.laneId && noteIds.length > 0;
      set({ ideas: null, preview: null, ...(replaced ? { selection: { kind: 'notes', laneId: preview.laneId, noteIds } } : {}) });
    },
    openVariations: (laneId, ideaId, count) =>
      set((s) => ({ variations: { ...s.variations, [laneId]: { ...s.variations[laneId], [ideaId]: count } } })),
  }));
}

/** After an undo, the selection is gone, so an open Ideas panel is about the whole lane. */
/**
 * After undo or redo: the lane as it was, focused, showing the pattern the step was in (which then
 * plays there, as if you'd chosen it), with nothing selected.
 */
function shown(s: AppState, moved: Moved): Partial<AppState> {
  const other = moved.lane.currentPatternId !== moved.patternId;
  const restored = replaceLane(s.song, moved.lane);
  const song = other ? setCell(restored, restored.currentSceneId, moved.lane.id, { patternId: moved.patternId }) : restored;
  const lane = song.lanes.find((l) => l.id === moved.lane.id)!;
  return { song, history: moved.history, focusedLaneId: lane.id, selection: null, preview: null, ...(other ? onOtherPattern({ ...s, song }, song, lane.id) : wholeScope(s.ideas, lane)) };
}

function wholeScope(ideas: AppState['ideas'], lane: Lane): Partial<AppState> {
  return ideas?.laneId === lane.id ? { ideas: { laneId: lane.id, scope: wholeLane(lane) } } : {};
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
