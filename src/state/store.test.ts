import { describe, expect, it } from 'vitest';
import { getLens } from '../engine/lenses/lenses';
import { enterChord } from '../engine/model/chords';
import { toggleHit } from '../engine/model/notes';
import { TICKS_PER_BAR } from '../engine/model/time';
import { currentPattern } from '../engine/model/types';
import { parseChordSymbol } from '../engine/theory/chord';
import { createAppStore } from './store';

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
