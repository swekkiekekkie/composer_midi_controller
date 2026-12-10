/**
 * Lanes that play (M3, FR-T1–T5). A lane re-rolls into material that fits its function and the
 * lens: drum grooves with anchors, stab and comping rhythms on the lane's own chords, bass on the
 * roots of the effective harmony, and a skeleton of guide tones for a lead (M9).
 *
 * A roll changes the lane's notes directly (F9): no ghost, no confirm. Undo takes it back, and
 * the store keeps a short history of rolls (FR-T3). Locked notes and locked drum rows stay as
 * they are (FR-T2). A rhythm only says when; pitches come from the chords (P2).
 */

import { analyseHarmony } from '../analysis/harmony';
import { spanAt as harmonyAt } from '../analysis/fit';
import { DRUM_ROWS, ACCENT_VELOCITY, NORMAL_VELOCITY } from '../lenses/drums';
import { getLens, type Lens } from '../lenses/lenses';
import { fromChordRef } from '../model/chords';
import { newId } from '../model/ids';
import { withPattern } from '../model/notes';
import { REGISTERS } from '../model/registers';
import { TICKS_PER_STEP, STEPS_PER_BAR, type Tick } from '../model/time';
import { currentPattern, patternTicks, type Id, type Lane, type Note, type Song } from '../model/types';
import { formatChord, parseChordSymbol, type Chord } from '../theory/chord';
import { formatNote, mod12, pitchClassOf, type Midi, type PitchClass } from '../theory/pitch';
import { voiceChord } from '../voicing/voicing';
import { pick, type Random } from './random';
import { against, parseSteps, spread, tile, withLengths, type AgainstMode, type Hit } from './rhythm';

/** Where a pitched lane's rhythm comes from when it re-rolls. */
export type RhythmSource =
  | { kind: 'lens' }
  /** Built against another lane's current hits (R10, FR-T4). */
  | { kind: 'against'; laneId: Id; mode: AgainstMode }
  /** `hits` spread evenly over `steps` (R3). */
  | { kind: 'spread'; hits: number; steps: number };

export const LENS_SOURCE: RhythmSource = { kind: 'lens' };

const STAB_VELOCITY = 96;
const BASS_LOW = 36; // C2: roots go in C2–B2

/** Re-roll a lane (R9). Drums, chords and bass get a new rhythm; a lead gets a new skeleton. */
export function rollLane(song: Song, laneId: Id, source: RhythmSource, rand: Random): Lane {
  const lane = song.lanes.find((l) => l.id === laneId);
  if (!lane) throw new Error(`No lane ${laneId}`);
  const lens = getLens(song.lensId);
  switch (lane.function) {
    case 'drums':
      return rollDrums(lane, lens, rand);
    case 'chords':
      return rollChords(song, lane, lens, source, rand);
    case 'bass':
      return rollBass(song, lane, lens, source, rand);
    case 'lead':
      return skeleton(song, laneId, rand);
  }
}

// ——— Drums ———

function rollDrums(lane: Lane, lens: Lens, rand: Random): Lane {
  const pattern = currentPattern(lane);
  const total = patternTicks(pattern) / TICKS_PER_STEP;
  const lockedRows = new Set(pattern.lockedRows ?? []);
  const rolled = new Set(DRUM_ROWS.filter((r) => lens.groove[r.id] && !lockedRows.has(r.pitch)).map((r) => r.pitch));
  // Locked notes, locked rows, and rows the lens has no opinion about all stay.
  const kept = pattern.notes.filter((n) => n.locked || !rolled.has(n.pitch));
  const keptAt = new Set(kept.map((n) => `${n.pitch}:${n.start}`));
  const notes = [...kept];
  for (const row of DRUM_ROWS) {
    if (!rolled.has(row.pitch)) continue;
    const options = lens.groove[row.id]!;
    let bar = pick(rand, options);
    // Rows with a choice also get the odd small change, so rolls don't repeat too soon.
    if (options.length > 1 && rand() < 0.35) bar = nudge(bar, rand);
    for (const hit of tile(parseSteps(bar), STEPS_PER_BAR, total)) {
      const start = hit.step * TICKS_PER_STEP;
      if (keptAt.has(`${row.pitch}:${start}`)) continue;
      notes.push({
        id: newId('n'),
        pitch: row.pitch,
        start,
        duration: TICKS_PER_STEP,
        velocity: hit.accent ? ACCENT_VELOCITY : NORMAL_VELOCITY,
      });
    }
  }
  return withPattern(lane, (p) => ({ ...p, notes }));
}

/** Add or remove one hit on a weak step (an 8th offbeat or a 16th). */
function nudge(bar: string, rand: Random): string {
  const steps = (bar || '.'.repeat(STEPS_PER_BAR)).split('');
  const weak = steps.map((_, i) => i).filter((i) => i % 4 !== 0);
  const i = pick(rand, weak);
  steps[i] = steps[i] === '.' ? 'x' : steps[i] === '-' ? '-' : '.';
  return steps.join('');
}

// ——— Rhythms for pitched lanes ———

/** The onset steps of a lane's current pattern, repeated over `total` steps. */
export function onsetSteps(lane: Lane, total: number): number[] {
  const pattern = currentPattern(lane);
  const length = patternTicks(pattern) / TICKS_PER_STEP;
  const own = [...new Set(pattern.notes.map((n) => Math.floor(n.start / TICKS_PER_STEP)).filter((s) => s < length))];
  const result: number[] = [];
  for (let offset = 0; offset < total; offset += length) for (const s of own) if (offset + s < total) result.push(offset + s);
  return result.sort((a, b) => a - b);
}

function rhythmFor(song: Song, lane: Lane, lens: Lens, source: RhythmSource, rand: Random, maxSteps: number): Hit[] {
  const total = patternTicks(currentPattern(lane)) / TICKS_PER_STEP;
  if (source.kind === 'against') {
    const reference = song.lanes.find((l) => l.id === source.laneId && l.id !== lane.id);
    if (reference) {
      const theirs = onsetSteps(reference, total);
      // Filling gaps and answering stop short of the other lane's next hit.
      const stops = source.mode === 'fill' || source.mode === 'answer' ? theirs : [];
      return withLengths(against(theirs, total, source.mode, rand), total, maxSteps, stops);
    }
  }
  if (source.kind === 'spread') return spread(source.hits, source.steps, total, maxSteps);
  const options = lane.function === 'bass' ? lens.rhythms.bass : lens.rhythms.chords;
  return tile(parseSteps(pick(rand, options)), STEPS_PER_BAR, total);
}

/** The chord that stands in when a lane has no chords yet (S4, step 7): the key's tonic, or Cm7. */
export function placeholderChord(song: Song): Chord {
  const key = song.key;
  const symbol = key ? `${formatNote(key.tonic)}${key.mode === 'minor' ? 'm7' : 'maj7'}` : 'Cm7';
  return parseChordSymbol(symbol)!;
}

// ——— Chords ———

/** The stabs of a pattern: onset → pitches, low to high. */
function stabsOf(notes: Note[]): Map<Tick, Midi[]> {
  const stabs = new Map<Tick, Midi[]>();
  for (const n of [...notes].sort((a, b) => a.start - b.start || a.pitch - b.pitch)) {
    stabs.set(n.start, [...(stabs.get(n.start) ?? []), n.pitch]);
  }
  return stabs;
}

/**
 * New stab rhythm for a chords lane, keeping its pitches (P2): each new stab takes the notes of
 * the nearest earlier stab in the same chord span (else the first one in it), so voicings you
 * shaped survive. A span with no notes gets the lens voicing; a lane with no chords and no notes
 * plays a placeholder chord.
 */
function rollChords(song: Song, lane: Lane, lens: Lens, source: RhythmSource, rand: Random): Lane {
  const pattern = currentPattern(lane);
  const stabs = stabsOf(pattern.notes);
  const lockedStarts = new Set(pattern.notes.filter((n) => n.locked).map((n) => n.start));
  const kept = pattern.notes.filter((n) => n.locked);
  const notes = [...kept];
  let previous: Midi[] = [];
  for (const hit of rhythmFor(song, lane, lens, source, rand, lens.stabSteps)) {
    const start = hit.step * TICKS_PER_STEP;
    if (lockedStarts.has(start)) continue;
    const pitches = stabPitches(song, pattern.chordSpans, stabs, start, lens, previous);
    previous = pitches;
    for (const pitch of pitches) {
      notes.push({
        id: newId('n'),
        pitch,
        start,
        duration: hit.length * TICKS_PER_STEP,
        velocity: hit.accent ? ACCENT_VELOCITY : STAB_VELOCITY,
      });
    }
  }
  return withPattern(lane, (p) => ({ ...p, notes }));
}

function stabPitches(
  song: Song,
  spans: Lane['patterns'][number]['chordSpans'],
  stabs: Map<Tick, Midi[]>,
  tick: Tick,
  lens: Lens,
  previous: Midi[],
): Midi[] {
  const span = spans.find((s) => s.start <= tick && tick < s.end);
  const onsets = [...stabs.keys()].filter((t) => !span || (span.start <= t && t < span.end));
  const before = onsets.filter((t) => t <= tick);
  const source = before.length > 0 ? before[before.length - 1] : onsets[0];
  if (source !== undefined) return stabs.get(source)!;
  const chord = span ? fromChordRef(span.chord) : placeholderChord(song);
  return voiceChord(chord, { texture: lens.texture, previous });
}

// ——— Bass ———

/** The effective harmony with one lane left out, so a lane isn't built on its own old notes. */
function harmonyWithout(song: Song, laneId: Id) {
  const others: Song = {
    ...song,
    lanes: song.lanes.map((l) => (l.id === laneId ? withPattern(l, (p) => ({ ...p, notes: [] })) : l)),
  };
  return analyseHarmony(others);
}

function chordOf(span: { base: Chord | null; readings: { chord: Chord }[] } | undefined): Chord | null {
  return span ? (span.base ?? span.readings[0]?.chord ?? null) : null;
}

/** The pitch class a bass plays for a chord: its slash bass, else its root. */
function bassClass(chord: Chord): PitchClass {
  return pitchClassOf(chord.bass ?? chord.root);
}

function bassPitch(pc: PitchClass): Midi {
  return BASS_LOW + mod12(pc - BASS_LOW);
}

/** New bass rhythm on the roots of the effective harmony (S1 step 6, S10 step 3). */
function rollBass(song: Song, lane: Lane, lens: Lens, source: RhythmSource, rand: Random): Lane {
  const pattern = currentPattern(lane);
  const spans = harmonyWithout(song, lane.id);
  const lockedStarts = new Set(pattern.notes.filter((n) => n.locked).map((n) => n.start));
  const notes = pattern.notes.filter((n) => n.locked);
  const own = [...pattern.notes].sort((a, b) => a.start - b.start);
  const fallback = pitchClassOf(song.key ? song.key.tonic : placeholderChord(song).root);
  for (const hit of rhythmFor(song, lane, lens, source, rand, 4)) {
    const start = hit.step * TICKS_PER_STEP;
    if (lockedStarts.has(start)) continue;
    const chord = chordOf(harmonyAt(spans, start));
    // No harmony there: keep the lane's own nearest earlier pitch, else the key's tonic.
    const ownBefore = own.filter((n) => n.start <= start).at(-1) ?? own[0];
    const pitch = chord
      ? bassPitch(bassClass(chord))
      : ownBefore
        ? ownBefore.pitch
        : bassPitch(fallback);
    notes.push({
      id: newId('n'),
      pitch,
      start,
      duration: hit.length * TICKS_PER_STEP,
      velocity: hit.accent ? ACCENT_VELOCITY : NORMAL_VELOCITY,
    });
  }
  return withPattern(lane, (p) => ({ ...p, notes }));
}

// ——— Skeleton ———

export interface ChordRun {
  start: Tick;
  end: Tick;
  chord: Chord;
}

/** The effective chords under a lane (without it), merged where the chord stays the same. */
export function chordRuns(song: Song, laneId: Id): ChordRun[] {
  const lane = song.lanes.find((l) => l.id === laneId);
  if (!lane) return [];
  const length = patternTicks(currentPattern(lane));
  const runs: ChordRun[] = [];
  for (const span of harmonyWithout(song, laneId)) {
    const chord = chordOf(span);
    if (!chord || span.start >= length) continue;
    const end = Math.min(span.end, length);
    const last = runs.at(-1);
    if (last && last.end === span.start && formatChord(last.chord) === formatChord(chord)) last.end = end;
    else runs.push({ start: span.start, end, chord });
  }
  return runs;
}

/**
 * The tones that best define a chord, best first (M9): the 3rd (or the 4th or 2nd standing in
 * for it), then the 7th or 6th. A chord with none of them falls back to its root.
 */
export function guideTones(chord: Chord): PitchClass[] {
  const root = pitchClassOf(chord.root);
  const find = (...numbers: number[]) => {
    for (const number of numbers) {
      const degree = chord.quality.degrees.find((d) => d.number === number);
      if (degree) return mod12(root + degree.semitones);
    }
    return null;
  };
  const tones = [find(3, 4, 2), find(7, 6)].filter((pc): pc is PitchClass => pc !== null);
  return tones.length > 0 ? tones : [root];
}

const LEAD_CENTRE = 67; // G4

/** The octave of `pc` nearest to `previous` (or to the centre), inside the lead's register. */
function leadPitch(pc: PitchClass, previous: Midi | null): Midi {
  const { low, high } = REGISTERS.lead;
  const target = previous ?? LEAD_CENTRE;
  const options: Midi[] = [];
  for (let m = low; m <= high; m++) if (mod12(m) === pc) options.push(m);
  options.sort((a, b) => Math.abs(a - target) - Math.abs(b - target) || Math.abs(a - LEAD_CENTRE) - Math.abs(b - LEAD_CENTRE));
  return options[0]!;
}

/**
 * A skeleton (FR-T5, M9): one long note per chord. A lead gets each chord's most defining
 * tone, moving as little as possible from the note before (S9: E | C♯ | F | B over
 * C6 A7 Dm7 G7). A bass gets the roots. With `rand`, a lead may take the 7th instead of the 3rd
 * here and there, so re-rolling gives variations; without it, it's always the first choice.
 */
export function skeleton(song: Song, laneId: Id, rand: Random | null): Lane {
  const lane = song.lanes.find((l) => l.id === laneId);
  if (!lane) throw new Error(`No lane ${laneId}`);
  const pattern = currentPattern(lane);
  const locked = pattern.notes.filter((n) => n.locked);
  const notes = [...locked];
  let previous: Midi | null = null;
  for (const run of chordRuns(song, laneId)) {
    if (locked.some((n) => n.start >= run.start && n.start < run.end)) continue;
    let pitch: Midi;
    if (lane.function === 'bass') {
      pitch = bassPitch(bassClass(run.chord));
    } else {
      const tones = guideTones(run.chord);
      const pc = rand && tones.length > 1 && rand() < 0.4 ? tones[1]! : tones[0]!;
      pitch = leadPitch(pc, previous);
    }
    previous = pitch;
    notes.push({ id: newId('n'), pitch, start: run.start, duration: run.end - run.start, velocity: NORMAL_VELOCITY });
  }
  return withPattern(lane, (p) => ({ ...p, notes }));
}

/**
 * Redo one span of a lane for a new chord (FR-A5's "redo", S9 step 5). A bass keeps its rhythm
 * and moves to the new root; any other lane gets a skeleton note for the span, led from the
 * note before it. Locked notes stay.
 */
export function redoSpan(lane: Lane, start: Tick, end: Tick, chord: Chord): Lane {
  return withPattern(lane, (p) => {
    const inSpan = (n: Note) => n.start >= start && n.start < end && !n.locked;
    if (lane.function === 'bass') {
      return { ...p, notes: p.notes.map((n) => (inSpan(n) ? { ...n, pitch: bassPitch(bassClass(chord)) } : n)) };
    }
    const before = p.notes.filter((n) => n.start < start).sort((a, b) => a.start - b.start).at(-1);
    const pitch = leadPitch(guideTones(chord)[0]!, before?.pitch ?? null);
    const kept = p.notes.filter((n) => !inSpan(n));
    if (kept.some((n) => n.start >= start && n.start < end)) return { ...p, notes: kept };
    return { ...p, notes: [...kept, { id: newId('n'), pitch, start, duration: end - start, velocity: NORMAL_VELOCITY }] };
  });
}

/** Two rolls that would sound the same (same pitches, onsets, lengths and loudness). */
export function sameNotes(a: Note[], b: Note[]): boolean {
  const key = (notes: Note[]) =>
    notes
      .map((n) => `${n.pitch}:${n.start}:${n.duration}:${n.velocity}`)
      .sort()
      .join('|');
  return key(a) === key(b);
}
