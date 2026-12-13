import { describe, expect, it } from 'vitest';
import { getLens } from '../engine/lenses/lenses';
import { enterChord } from '../engine/model/chords';
import { toggleHit } from '../engine/model/notes';
import { TICKS_PER_BAR } from '../engine/model/time';
import { currentPattern } from '../engine/model/types';
import { parseChordSymbol } from '../engine/theory/chord';
import { ideasFor } from '../engine/ideas/ideas';
import type { Idea } from '../engine/ideas/types';
import { createAppStore, heardSong } from './store';

describe('undo per lane (F17, S8)', () => {
  it('undoes the drum roll without touching the chords', () => {
    const store = createAppStore();
    store.getState().addLane('chords');
    store.getState().addLane('drums');
    const [chords, drums] = store.getState().song.lanes;

    store.getState().changeLane(chords!.id, (l) => enterChord(l, 0, TICKS_PER_BAR, parseChordSymbol('Db7')!, getLens(null).texture));
    store.getState().changeLane(drums!.id, (l) => toggleHit(l, 36, 24, 24, false));

    store.getState().undoLane(drums!.id);
    const lanes = store.getState().song.lanes;
    expect(currentPattern(lanes[0]!).chordSpans).toHaveLength(1); // D♭7 still there
    expect(currentPattern(lanes[1]!).notes.some((n) => n.start === 24 && n.pitch === 36)).toBe(false);

    store.getState().redoLane(drums!.id);
    expect(currentPattern(store.getState().song.lanes[1]!).notes.some((n) => n.start === 24)).toBe(true);
  });

  it('does nothing when there is nothing to undo', () => {
    const store = createAppStore();
    store.getState().addLane('lead');
    const before = store.getState().song;
    store.getState().undoLane(before.lanes[0]!.id);
    expect(store.getState().song).toBe(before);
  });
});

describe('muting', () => {
  it('mutes a lane without adding an undo step', () => {
    const store = createAppStore();
    store.getState().addLane('bass');
    const id = store.getState().song.lanes[0]!.id;
    store.getState().setLaneMuted(id, true);
    expect(store.getState().song.lanes[0]!.muted).toBe(true);
    expect(store.getState().history[id]).toBeUndefined();
  });
});

describe('song settings', () => {
  it('clamps the tempo', () => {
    const store = createAppStore();
    store.getState().setTempo(1000);
    expect(store.getState().song.tempo).toBe(300);
  });

  it('changing the lens changes no notes (P6)', () => {
    const store = createAppStore();
    store.getState().addLane('drums');
    const notes = currentPattern(store.getState().song.lanes[0]!).notes;
    store.getState().setLens('breakbeat');
    expect(currentPattern(store.getState().song.lanes[0]!).notes).toBe(notes);
  });
});

describe('previewing an idea (R1)', () => {
  function withDrums() {
    const store = createAppStore();
    store.getState().setLens('house');
    store.getState().addLane('drums');
    const id = store.getState().song.lanes[0]!.id;
    store.getState().openIdeas(id);
    const idea = (wanted: string): Idea =>
      ideasFor(store.getState().song, id, store.getState().ideas!.scope).flatMap((f) => f.ideas).find((i) => i.id === wanted)!;
    return { store, id, idea, notes: () => currentPattern(store.getState().song.lanes[0]!).notes };
  }

  it('is heard, but not in the song, its history or what gets saved', () => {
    const { store, id, idea } = withDrums();
    const song = store.getState().song;
    store.getState().setPreview(idea('groove:chicago'));
    expect(store.getState().song).toBe(song);
    expect(store.getState().history[id]).toBeUndefined();
    expect(heardSong(store.getState()).lanes[0]!.patterns).toBe(store.getState().preview!.idea.lane.patterns);
  });

  it('keeping it is one undo step, and closes the panel', () => {
    const { store, id, idea, notes } = withDrums();
    const before = notes();
    store.getState().setPreview(idea('groove:chicago'));
    store.getState().keepPreview();
    expect(notes()).not.toBe(before);
    expect(store.getState().ideas).toBeNull();
    store.getState().undoLane(id);
    expect(notes()).toEqual(before);
  });

  it('closing the panel, an edit, another lane or another lens drops it', () => {
    const { store, id, idea } = withDrums();
    const preview = () => {
      store.getState().openIdeas(id);
      store.getState().setPreview(idea('groove:chicago'));
      expect(store.getState().preview).not.toBeNull();
    };
    preview();
    store.getState().closeIdeas();
    expect(store.getState().preview).toBeNull();
    preview();
    store.getState().changeLane(id, (l) => toggleHit(l, 36, 24, 24, false));
    expect(store.getState().preview).toBeNull();
    preview();
    store.getState().setLens('techno');
    expect(store.getState().preview).toBeNull();
    store.getState().setLens('house');
    preview();
    store.getState().addLane('bass');
    expect(store.getState().preview).toBeNull();
    expect(store.getState().ideas).toBeNull();
  });

  it('a mute while previewing stays a mute', () => {
    const { store, id, idea } = withDrums();
    store.getState().setPreview(idea('groove:chicago'));
    store.getState().setLaneMuted(id, true);
    expect(heardSong(store.getState()).lanes[0]!.muted).toBe(true);
    store.getState().keepPreview();
    expect(store.getState().song.lanes[0]!.muted).toBe(true);
  });

  it('the panel follows what you select in its lane', () => {
    const { store, id } = withDrums();
    store.getState().select({ kind: 'span', laneId: id, start: 0, end: TICKS_PER_BAR, rows: [42] });
    expect(store.getState().ideas!.scope).toEqual({ start: 0, end: TICKS_PER_BAR, rows: [42] });
    store.getState().select(null);
    expect(store.getState().ideas!.scope).toEqual({ start: 0, end: 4 * TICKS_PER_BAR });
  });
});

describe('trying a genre’s tempo and swing', () => {
  it('remembers yours, however many you try', () => {
    const store = createAppStore();
    store.getState().setTempo(97);
    store.getState().tryFeel({ tempo: 122, swing: { amount: 0.1, grid: 16 } });
    store.getState().tryFeel({ tempo: 128, swing: { amount: 0.5, grid: 16 } });
    store.getState().restoreFeel();
    expect(store.getState().song.tempo).toBe(97);
    expect(store.getState().song.swing.amount).toBe(0);
  });
});
