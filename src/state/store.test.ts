import { describe, expect, it } from 'vitest';
import { getLens } from '../engine/lenses/lenses';
import { enterChord } from '../engine/model/chords';
import { toggleHit } from '../engine/model/notes';
import { copyScene, removeScene, selectScene } from '../engine/model/scenes';
import { TICKS_PER_BAR } from '../engine/model/time';
import { currentPattern } from '../engine/model/types';
import { parseChordSymbol } from '../engine/theory/chord';
import { ideasFor } from '../engine/ideas/ideas';
import type { Idea } from '../engine/ideas/types';
import { createAppStore, heardSong } from './store';

describe('undo for the whole song (D61)', () => {
  function chordsAndDrums() {
    const store = createAppStore();
    store.getState().addLane('chords');
    store.getState().addLane('drums');
    const [chords, drums] = store.getState().song.lanes;
    const chord = () => currentPattern(store.getState().song.lanes[0]!).chordSpans.length;
    const hit = () => currentPattern(store.getState().song.lanes.find((l) => l.id === drums!.id)!).notes.some((n) => n.start === 24 && n.pitch === 36);
    return { store, chords: chords!, drums: drums!, chord, hit };
  }

  it('takes back the last edit anywhere, and shows the lane it was in', () => {
    const { store, chords, drums, chord, hit } = chordsAndDrums();
    store.getState().changeLane(chords.id, (l) => enterChord(l, 0, TICKS_PER_BAR, parseChordSymbol('Db7')!, getLens(null).texture));
    store.getState().changeLane(drums.id, (l) => toggleHit(l, 36, 24, 24, false));
    store.getState().focusLane(chords.id);

    store.getState().undo(); // the drum hit, the last edit, though the chords are focused
    expect(hit()).toBe(false);
    expect(chord()).toBe(1); // D♭7 still there
    expect(store.getState().focusedLaneId).toBe(drums.id);

    store.getState().undo(); // then the chord
    expect(chord()).toBe(0);
    expect(store.getState().focusedLaneId).toBe(chords.id);

    store.getState().redo();
    store.getState().redo();
    expect([chord(), hit()]).toEqual([1, true]);
  });

  it('a later edit elsewhere survives undoing an earlier one', () => {
    const { store, chords, drums, chord, hit } = chordsAndDrums();
    store.getState().changeLane(drums.id, (l) => toggleHit(l, 36, 24, 24, false));
    store.getState().changeLane(chords.id, (l) => enterChord(l, 0, TICKS_PER_BAR, parseChordSymbol('Db7')!, getLens(null).texture));
    store.getState().undo();
    store.getState().undo();
    expect([chord(), hit()]).toEqual([0, false]);
    store.getState().redo(); // the drums come back on their own
    expect([chord(), hit()]).toEqual([0, true]);
  });

  it('forgets the steps of a removed lane', () => {
    const { store, chords, drums, hit } = chordsAndDrums();
    store.getState().changeLane(chords.id, (l) => enterChord(l, 0, TICKS_PER_BAR, parseChordSymbol('Db7')!, getLens(null).texture));
    store.getState().changeLane(drums.id, (l) => toggleHit(l, 36, 24, 24, false));
    store.getState().removeLane(chords.id);
    store.getState().undo();
    expect(hit()).toBe(false);
    expect(store.getState().history.past).toHaveLength(0);
  });

  it('one drag of a slider is one undo step; the next drag is another', () => {
    const store = createAppStore();
    store.getState().addLane('chords');
    const id = store.getState().song.lanes[0]!.id;
    const set = (value: number, drag: number) =>
      store.getState().changeLane(id, (l) => ({ ...l, soundSettings: { ...l.soundSettings, brightness: value } }), `sound:brightness:${drag}`);
    for (const v of [50, 40, 30]) set(v, 1);
    for (const v of [20, 10]) set(v, 2);
    const brightness = () => store.getState().song.lanes[0]!.soundSettings?.brightness;
    expect(brightness()).toBe(10);
    store.getState().undo();
    expect(brightness()).toBe(30);
    store.getState().undo();
    expect(brightness()).toBeUndefined();
  });

  it('does nothing when there is nothing to undo', () => {
    const store = createAppStore();
    store.getState().addLane('lead');
    const before = store.getState().song;
    store.getState().undo();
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
    expect(store.getState().history.past).toHaveLength(0);
  });

  it('is per scene: it writes the edited scene’s cell and leaves the others alone', () => {
    const store = createAppStore();
    store.getState().addLane('bass');
    const id = store.getState().song.lanes[0]!.id;
    store.getState().changeScenes((s) => copyScene(s, s.currentSceneId));
    store.getState().setLaneMuted(id, true);
    const { song } = store.getState();
    expect(song.scenes.map((s) => s.cells[id]!.muted)).toEqual([false, true]);
    store.getState().changeScenes((s) => selectScene(s, s.scenes[0]!.id));
    expect(store.getState().song.lanes[0]!.muted).toBe(false);
  });

  it('choosing a pattern writes the cell, and undo shows the pattern in the cell too', () => {
    const store = createAppStore();
    store.getState().addLane('bass');
    const id = store.getState().song.lanes[0]!.id;
    store.getState().cloneLanePattern(id);
    store.getState().changeLane(id, (l) => ({ ...l, patterns: l.patterns.map((p) => (p.id === l.currentPatternId ? { ...p, lengthBars: 2 } : p)) }));
    store.getState().choosePattern(id, store.getState().song.lanes[0]!.patterns[0]!.id);
    store.getState().undo(); // the edit was in the clone: shows it, and plays it in this scene
    const { song } = store.getState();
    expect(song.scenes[0]!.cells[id]!.patternId).toBe(song.lanes[0]!.patterns[1]!.id);
    expect(song.lanes[0]!.currentPatternId).toBe(song.lanes[0]!.patterns[1]!.id);
  });

  it('removing a scene mid-playback does not break what is heard', () => {
    const store = createAppStore();
    store.getState().addLane('bass');
    store.getState().changeScenes((s) => copyScene(s, s.currentSceneId));
    store.getState().changeScenes((s) => removeScene(s, s.currentSceneId));
    expect(heardSong(store.getState()).scenes).toHaveLength(1);
    expect(heardSong(store.getState()).currentSceneId).toBe(store.getState().song.scenes[0]!.id);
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
    const { store, idea } = withDrums();
    const song = store.getState().song;
    store.getState().setPreview(idea('groove:chicago'));
    expect(store.getState().song).toBe(song);
    expect(store.getState().history.past).toHaveLength(0);
    expect(heardSong(store.getState()).lanes[0]!.patterns).toBe(store.getState().preview!.idea.lane.patterns);
  });

  it('keeping it is one undo step, and closes the panel', () => {
    const { store, idea, notes } = withDrums();
    const before = notes();
    store.getState().setPreview(idea('groove:chicago'));
    store.getState().keepPreview();
    expect(notes()).not.toBe(before);
    expect(store.getState().ideas).toBeNull();
    store.getState().undo();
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
    const ranges = [{ start: 0, end: TICKS_PER_BAR }];
    store.getState().select({ kind: 'span', laneId: id, ranges, rows: [42] });
    expect(store.getState().ideas!.scope).toEqual({ ranges, rows: [42] });
    store.getState().select(null);
    expect(store.getState().ideas!.scope).toEqual({ ranges: [{ start: 0, end: 4 * TICKS_PER_BAR }] });
  });

  it('selecting something else keeps the idea, worked out for the new selection', () => {
    const { store, id, idea, notes } = withDrums();
    const before = notes();
    const bar = (n: number) => ({ start: (n - 1) * TICKS_PER_BAR, end: n * TICKS_PER_BAR });
    const beat = (n: number, b: number) => ({ start: bar(n).start + (b - 1) * 96, end: bar(n).start + b * 96 });
    const select = (...ranges: { start: number; end: number }[]) => store.getState().select({ kind: 'span', laneId: id, ranges });
    const changedIn = () => {
      const had = new Set(before.map((n) => `${n.pitch}:${n.start}:${n.velocity}`));
      return currentPattern(store.getState().preview!.idea.lane).notes.filter((n) => !had.has(`${n.pitch}:${n.start}:${n.velocity}`)).map((n) => n.start);
    };

    select(bar(1));
    store.getState().setPreview(idea('groove:skipping-hat'));
    select(bar(2), bar(4));
    expect(store.getState().preview!.idea.id).toBe('groove:skipping-hat');
    expect(changedIn().length).toBeGreaterThan(0);
    for (const at of changedIn()) expect([2, 4]).toContain(Math.floor(at / TICKS_PER_BAR) + 1);

    // Its extra snare is only on beat 4, so on the snare row it changes nothing on beat 1...
    const snare = 38;
    store.getState().select({ kind: 'span', laneId: id, ranges: [beat(1, 1)], rows: [snare] });
    expect(store.getState().preview!.idea).toMatchObject({ id: 'groove:skipping-hat', current: true });
    store.getState().keepPreview();
    expect(notes()).toBe(before);
    expect(store.getState().ideas).not.toBeNull();
    // ...and it's back as soon as there's something to do.
    store.getState().select({ kind: 'span', laneId: id, ranges: [beat(1, 4)], rows: [snare] });
    expect(store.getState().preview!.idea.current).toBe(false);
    store.getState().keepPreview();
    expect(notes().length).toBe(before.length + 1);
  });

  it('an idea that can’t be used on the new selection stays selected, and says so', () => {
    const { store, id, idea } = withDrums();
    store.getState().setPreview(idea('every:2-4'));
    store.getState().select({ kind: 'span', laneId: id, ranges: [{ start: 0, end: TICKS_PER_BAR }] });
    const { idea: now } = store.getState().preview!;
    expect(now.id).toBe('every:2-4');
    expect(now.current).toBe(true);
    expect(now.unavailable).toMatch(/bar 4/);
    expect(currentPattern(heardSong(store.getState()).lanes[0]!).notes).toBe(currentPattern(store.getState().song.lanes[0]!).notes);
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

describe('patterns and undo', () => {
  function withClone() {
    const store = createAppStore();
    store.getState().setLens('house');
    store.getState().addLane('drums');
    const id = store.getState().song.lanes[0]!.id;
    const lane = () => store.getState().song.lanes[0]!;
    const count = (i: number) => lane().patterns[i]!.notes.length;
    const add = (tick: number) => store.getState().changeLane(id, (l) => toggleHit(l, 37, tick, 24, false));
    return { store, id, lane, count, add };
  }

  it('undo goes back through the clone, then into the pattern it came from, and shows each', () => {
    const { store, id, lane, count, add } = withClone();
    const plain = count(0);
    add(24);
    store.getState().cloneLanePattern(id);
    add(72);
    expect([count(0), count(1)]).toEqual([plain + 1, plain + 2]);
    store.getState().choosePattern(id, lane().patterns[0]!.id);
    // The last edit was in the clone: undo takes it back there, and shows the clone.
    store.getState().undo();
    expect([count(0), count(1)]).toEqual([plain + 1, plain + 1]);
    expect(lane().currentPatternId).toBe(lane().patterns[1]!.id);
    // The one before was in the first pattern, before the clone was made; the clone keeps its copy.
    store.getState().undo();
    expect([count(0), count(1)]).toEqual([plain, plain + 1]);
    expect(lane().currentPatternId).toBe(lane().patterns[0]!.id);
    store.getState().redo();
    store.getState().redo();
    expect([count(0), count(1)]).toEqual([plain + 1, plain + 2]);
  });

  it('a changed channel comes back by itself, leaving the notes alone', () => {
    const { store, id, lane, count, add } = withClone();
    const before = lane().channel;
    add(24);
    store.getState().changeLane(id, (l) => ({ ...l, channel: 9 }));
    store.getState().undo();
    expect(lane().channel).toBe(before);
    expect(count(0)).toBeGreaterThan(0);
  });

  it('an idea kept on a clone leaves the original as it was', () => {
    const { store, id, lane } = withClone();
    const before = lane().patterns[0]!.notes;
    store.getState().openIdeas(id);
    store.getState().setPreview(ideasFor(store.getState().song, id, store.getState().ideas!.scope).flatMap((f) => f.ideas).find((i) => i.id === 'groove:chicago')!);
    const heard = currentPattern(store.getState().preview!.idea.lane).notes;
    store.getState().keepPreview(true);
    expect(lane().patterns).toHaveLength(2);
    expect(lane().patterns[0]!.notes).toBe(before);
    expect(currentPattern(lane()).notes).toEqual(heard);
  });

  it('an idea you’re trying goes along to another pattern', () => {
    const { store, id, lane } = withClone();
    store.getState().cloneLanePattern(id);
    store.getState().openIdeas(id);
    store.getState().setPreview(ideasFor(store.getState().song, id, store.getState().ideas!.scope).flatMap((f) => f.ideas).find((i) => i.id === 'groove:chicago')!);
    store.getState().choosePattern(id, lane().patterns[0]!.id);
    expect(store.getState().preview!.idea.id).toBe('groove:chicago');
    expect(store.getState().preview!.idea.lane.currentPatternId).toBe(lane().patterns[0]!.id);
  });
});

describe('lane volume (T3)', () => {
  it('sets and resets a lane volume without history, redo or preview changes', () => {
    const store = createAppStore();
    store.getState().addLane('bass');
    const id = store.getState().song.lanes[0]!.id;
    const before = store.getState();
    store.getState().setLaneVolume(id, 40);
    expect(store.getState().song.lanes[0]!.volume).toBe(40);
    expect(store.getState().history).toBe(before.history);
    expect(store.getState().preview).toBe(before.preview);
    store.getState().setLaneVolume(id, 0);
    expect(store.getState().song.lanes[0]!.volume).toBe(0);
    store.getState().setLaneVolume(id, undefined);
    expect('volume' in store.getState().song.lanes[0]!).toBe(false);
  });

  it('undo does not move it', () => {
    const store = createAppStore();
    store.getState().addLane('bass');
    const id = store.getState().song.lanes[0]!.id;
    store.getState().changeLane(id, (l) => ({ ...l, name: 'X' }));
    store.getState().setLaneVolume(id, 30);
    store.getState().undo();
    expect(store.getState().song.lanes[0]!.volume).toBe(30);
  });
});
