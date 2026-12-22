/**
 * Effective harmony (P3, FR-A1, FR-A2): what all sounding lanes add up to, summarised per span.
 *
 * Chords and bass decide what the chord is; a melody only colours it. Step by step:
 *
 * 1. Every lane you hear (not muted, not resting in this scene) except drums plays its current pattern on repeat over the song
 *    cycle (the longest pattern), exactly as playback does: notes past a shortened pattern are
 *    silent, and notes are cut at the pattern end.
 * 2. The cycle is cut where the notes in the **chords lanes** change, to the 16th, so a chord
 *    pushed early starts where you hear it. Silence between stabs isn't a change: the chord rings
 *    on. A broken chord (one note at a time) is read a bar at a time. Typed chord edges and bar
 *    lines cut too.
 * 3. A **bass** line moves under a chord without changing it: walking lines and root-and-fifth
 *    patterns keep one chord. It only splits a stretch when it settles on another note for half
 *    a bar and that makes another chord (C E G over C, then over A: C, Am7).
 * 4. Each stretch is read from its chord notes plus its principal bass note, the one that sounds
 *    longest, with a head start for the first. A slash bass is shown only when a bass lane plays
 *    it and doesn't also play the root.
 * 5. **Typed chords** are base chords (P3): where what sounds fits inside one, it goes first and
 *    the plain reading stays as an alternative (C E G B under a typed Am9 is Am9, or Cmaj7).
 *    Where chords or bass take the harmony outside it, the plain reading wins. A typed chord whose
 *    notes come in less than a beat early counts from there, also around the end of the loop.
 * 6. A **melody** note held long enough may add to the chord on the same root (a held B♭ makes C
 *    a C7, an A makes it C6), and never moves the root. A note that doesn't fit any chord on that
 *    root is a tense note over it, not a new chord (F over Em7). Passing notes don't count.
 * 7. With no chords sounding, bass and melody are read together a bar at a time (S3: D F A is Dm).
 * 8. Neighbouring stretches with the same top reading merge, so the reading doesn't flicker.
 * 9. Where you said "that's not it" to a reading (FR-A9), your chord replaces it, for as long as
 *    the app would still read it that way.
 *
 * The readings it has to get right are in examples.test.ts.
 */

import { TICKS_PER_BAR, TICKS_PER_BEAT, TICKS_PER_STEP, type Tick } from '../model/time';
import { currentPattern, isSilent, patternTicks, songCycleTicks, type ReadingOverride, type Song } from '../model/types';
import { chordPitchClasses, formatChord, type Chord } from '../theory/chord';
import { fromChordRef } from '../model/chords';
import { defaultSpelling, mod12, pitchClassOf, type PitchClass } from '../theory/pitch';
import { PENALTY, readChord, type Reading } from './readings';

export interface HarmonySpan {
  /** Ticks within the song cycle (the longest pattern), start inclusive, end exclusive. */
  start: Tick;
  end: Tick;
  /** Most likely first. Empty when nothing harmonic sounds (silence, or a single pitch class). */
  readings: Reading[];
  /** The pitch classes that counted in this span. */
  counted: PitchClass[];
  /** The principal bass note's pitch class, or the lowest note's, or null when nothing sounds. */
  bass: PitchClass | null;
  /** The chord typed in a chords lane over this span (a base chord, P3), if any. */
  base: Chord | null;
}

/** Weights. Exported so tests and explanations can refer to them by name. */
export const WEIGHT = {
  /** Melody notes count a little less than bass notes when there are no chords. */
  lead: 0.6,
  /** Extra factor for passing notes: reached and left by step, or a 16th off the beat. */
  passing: 0.3,
  /** A melody note counts when its weighted share of the stretch (or of a beat) reaches this. */
  threshold: 0.25,
  /** A chord note counts when it sounds for this share of the time the chords lanes play. */
  chordShare: 0.15,
  /** The first bass note of a stretch counts this much more when picking the principal one. */
  firstBass: 1.5,
  /** The bass has settled when one note holds this share of a half bar's bass. */
  settled: 0.75,
} as const;

const READINGS_LIMIT = 4;

/** One note sounding once in the cycle (a pattern repeat). */
interface Occurrence {
  start: Tick;
  end: Tick;
  pitch: number;
  role: 'chords' | 'bass' | 'lead';
  passing: boolean;
}

interface TypedSpan {
  start: Tick;
  end: Tick;
  chord: Chord;
}

export interface Collected {
  notes: Occurrence[];
  typed: TypedSpan[];
  overrides: ReadingOverride[];
}

/** Passing and neighbour notes: at most a beat long, not on a bar line, stepped to and from. */
function isPassing(notes: { pitch: number; start: Tick; duration: Tick }[], i: number): boolean {
  const note = notes[i]!;
  if (note.start % TICKS_PER_BEAT !== 0 && note.duration <= TICKS_PER_STEP) return true;
  const before = notes[i - 1];
  const after = notes[i + 1];
  if (!before || !after || note.duration > TICKS_PER_BEAT || note.start % TICKS_PER_BAR === 0) return false;
  const step = (a: number, b: number) => Math.abs(a - b) >= 1 && Math.abs(a - b) <= 2;
  const joined = note.start - (before.start + before.duration) < TICKS_PER_BEAT && after.start - (note.start + note.duration) < TICKS_PER_BEAT;
  return joined && step(note.pitch, before.pitch) && step(note.pitch, after.pitch);
}

/**
 * The typed chords as they're played: a chord starts early where the lane's own notes, less than a
 * beat before the change, belong to it and not to the chord before it.
 */
function playedSpans(spans: TypedSpan[], notes: { pitch: number; start: Tick; duration: Tick }[], length: Tick): TypedSpan[] {
  const sorted = spans.filter((s) => s.start < length).map((s) => ({ ...s, end: Math.min(s.end, length) })).sort((a, b) => a.start - b.start);
  const inside = (chord: Chord, list: typeof notes) => list.every((n) => chordPitchClasses(chord).has(mod12(n.pitch)));
  const result: TypedSpan[] = sorted.map((s) => ({ ...s }));
  sorted.forEach((span, i) => {
    const next = sorted.find((s) => s.start === span.end % length);
    if (!next || next === span) return;
    const from = Math.max(span.start + 1, span.end - TICKS_PER_BEAT + 1);
    const starts = [...new Set(notes.filter((n) => n.start >= from && n.start < span.end).map((n) => n.start))].sort((a, b) => a - b);
    const early = starts.find((at) => {
      const sounding = notes.filter((n) => n.start < span.end && n.start + n.duration > at);
      return inside(next.chord, sounding) && !inside(span.chord, sounding);
    });
    if (early === undefined) return;
    result[i]!.end = early;
    if (span.end === length) result.push({ start: early, end: length, chord: next.chord });
    else result[i + 1]!.start = early;
  });
  return result;
}

/** Every sounding note and typed chord over the cycle, each pattern on repeat (step 1). */
export function collect(song: Song, cycle: Tick): Collected {
  const result: Collected = { notes: [], typed: [], overrides: [] };
  for (const lane of song.lanes) {
    if (isSilent(lane) || lane.function === 'drums') continue;
    const pattern = currentPattern(lane);
    const length = patternTicks(pattern);
    const role = lane.function;
    const own = pattern.notes.filter((n) => n.start < length).sort((a, b) => a.start - b.start || a.pitch - b.pitch);
    const played = role === 'chords' ? playedSpans(pattern.chordSpans.map((s) => ({ start: s.start, end: s.end, chord: fromChordRef(s.chord) })), own, length) : [];
    for (let offset = 0; offset < cycle; offset += length) {
      if (role === 'chords') {
        for (const span of played) {
          if (offset + span.start < cycle) result.typed.push({ ...span, start: offset + span.start, end: Math.min(offset + span.end, cycle) });
        }
        for (const o of pattern.readingOverrides ?? []) {
          if (o.start < length && offset + o.start < cycle) result.overrides.push({ ...o, start: offset + o.start, end: Math.min(offset + o.end, offset + length, cycle) });
        }
      }
      own.forEach((note, i) => {
        if (offset + note.start >= cycle) return; // a partial last repeat: this note falls past the cycle
        result.notes.push({
          start: offset + note.start,
          end: Math.min(offset + Math.min(note.start + note.duration, length), cycle),
          pitch: note.pitch,
          role,
          passing: role !== 'chords' && isPassing(own, i),
        });
      });
    }
  }
  return result;
}

interface Stretch {
  start: Tick;
  end: Tick;
}

/** Where the chords lanes change (step 2). */
function chordStretches(notes: Occurrence[], typed: TypedSpan[], cycle: Tick): Stretch[] {
  const steps = Math.ceil(cycle / TICKS_PER_STEP);
  const perBar = TICKS_PER_BAR / TICKS_PER_STEP;
  const chords = notes.filter((n) => n.role === 'chords');
  const sounding = Array.from({ length: steps }, (_, s) => {
    const from = s * TICKS_PER_STEP;
    return new Set(chords.filter((n) => n.start < from + TICKS_PER_STEP && n.end > from).map((n) => mod12(n.pitch)));
  });
  const content = sounding.map((pcs) => [...pcs].sort((a, b) => a - b).join(','));
  for (let bar = 0; bar * perBar < steps; bar++) {
    const inBar = sounding.slice(bar * perBar, (bar + 1) * perBar);
    const different = new Set(inBar.flatMap((pcs) => [...pcs]));
    const broken = different.size >= 2 && inBar.every((pcs) => pcs.size <= 1);
    if (broken) for (let s = bar * perBar; s < (bar + 1) * perBar && s < steps; s++) content[s] = `broken ${bar}`;
  }
  // Carry the last chord over silence, wrapping round from the end of the loop.
  let carried = [...content].reverse().find((c) => c !== '') ?? '';
  const filled = content.map((c) => (carried = c || carried));
  const cuts = new Set<number>([0]);
  for (let s = 1; s < steps; s++) if (filled[s] !== filled[s - 1]) cuts.add(s);
  for (const t of typed) cuts.add(t.start / TICKS_PER_STEP).add(t.end / TICKS_PER_STEP);
  // Bar lines cut too, unless the chord just changed ahead of one: a pushed chord stays whole.
  for (let s = perBar; s < steps; s += perBar) {
    const pushed = [1, 2, 3].some((d) => cuts.has(s - d)) && filled[s] === filled[s - 1];
    if (!pushed) cuts.add(s);
  }
  const sorted = [...cuts].filter((s) => s >= 0 && s < steps).sort((a, b) => a - b);
  return sorted.map((s, i) => ({ start: s * TICKS_PER_STEP, end: i + 1 < sorted.length ? sorted[i + 1]! * TICKS_PER_STEP : cycle }));
}

const overlap = (n: Stretch, start: Tick, end: Tick) => Math.min(end, n.end) - Math.max(start, n.start);

/** How long each bass note sounds in a stretch, and which one it rests on (step 4). */
function bassIn(notes: Occurrence[], start: Tick, end: Tick): { principal: PitchClass | null; shares: Map<PitchClass, number> } {
  const playing = notes.filter((n) => n.role === 'bass' && overlap(n, start, end) > 0).sort((a, b) => a.start - b.start || a.pitch - b.pitch);
  const time = new Map<PitchClass, number>();
  let total = 0;
  for (const n of playing) {
    time.set(mod12(n.pitch), (time.get(mod12(n.pitch)) ?? 0) + overlap(n, start, end));
    total += overlap(n, start, end);
  }
  const first = playing.find((n) => n.start >= start) ?? playing[0];
  let principal: PitchClass | null = null;
  let best = -1;
  for (const [pc, ticks] of time) {
    const weight = ticks * (first && mod12(first.pitch) === pc ? WEIGHT.firstBass : 1);
    if (weight > best) [principal, best] = [pc, weight];
  }
  return { principal, shares: new Map([...time].map(([pc, ticks]) => [pc, ticks / total])) };
}

interface Read {
  readings: Reading[];
  counted: PitchClass[];
  bass: PitchClass | null;
}

/** Weights of melody notes (and bass notes, with no chords) in a stretch, in beats. */
function lineWeights(notes: Occurrence[], roles: Occurrence['role'][], start: Tick, end: Tick): Map<PitchClass, number> {
  const weights = new Map<PitchClass, number>();
  for (const n of notes) {
    const ticks = overlap(n, start, end);
    if (!roles.includes(n.role) || ticks <= 0) continue;
    const factor = (n.role === 'lead' ? WEIGHT.lead : 1) * (n.passing ? WEIGHT.passing : 1);
    weights.set(mod12(n.pitch), (weights.get(mod12(n.pitch)) ?? 0) + (ticks / TICKS_PER_BEAT) * factor);
  }
  return weights;
}

function lowestIn(notes: Occurrence[], role: Occurrence['role'], start: Tick, end: Tick, among: Set<PitchClass>): PitchClass | null {
  const pitches = notes.filter((n) => n.role === role && overlap(n, start, end) > 0 && among.has(mod12(n.pitch))).map((n) => n.pitch);
  return pitches.length ? mod12(Math.min(...pitches)) : null;
}

/** What one stretch adds up to (steps 4 to 7). */
function readStretch({ notes, typed }: Collected, start: Tick, end: Tick): Read {
  const chords = notes.filter((n) => n.role === 'chords' && overlap(n, start, end) > 0);
  const { principal, shares } = bassIn(notes, start, end);
  const core = new Set<PitchClass>();

  if (chords.length > 0) {
    const time = new Map<PitchClass, number>();
    for (const n of chords) time.set(mod12(n.pitch), (time.get(mod12(n.pitch)) ?? 0) + overlap(n, start, end));
    const longest = Math.max(...time.values());
    for (const [pc, ticks] of time) if (ticks / longest >= WEIGHT.chordShare) core.add(pc);
    if (principal !== null) core.add(principal);
  } else {
    for (const [pc, beats] of lineWeights(notes, ['bass', 'lead'], start, end)) if (beats >= WEIGHT.threshold) core.add(pc);
  }
  if (core.size === 0) return { readings: [], counted: [], bass: null };

  const bass =
    (principal !== null && core.has(principal) ? principal : null) ??
    lowestIn(notes, 'chords', start, end, core) ??
    lowestIn(notes, 'bass', start, end, core) ??
    lowestIn(notes, 'lead', start, end, core);
  if (bass === null) return { readings: [], counted: [...core], bass: null };

  // With no chords to lean on, set aside the weakest note while no chord holds them all.
  let used = [...core];
  let readings = readChord({ pitchClasses: used, bass });
  if (readings.length === 0) {
    const weights = lineWeights(notes, ['chords', 'bass', 'lead'], start, end);
    while (readings.length === 0 && used.length >= 3) {
      const weakest = used.filter((pc) => pc !== bass).reduce((a, b) => ((weights.get(a) ?? 0) <= (weights.get(b) ?? 0) ? a : b));
      used = used.filter((pc) => pc !== weakest);
      readings = readChord({ pitchClasses: used, bass });
    }
  }

  // A slash bass only when a bass lane rests on it and leaves the root alone.
  const keepsSlash = (r: Reading) => principal !== null && (shares.get(pitchClassOf(r.chord.root)) ?? 0) < WEIGHT.threshold;
  readings = plainBass(readings, keepsSlash);

  // Typed chords go first where everything in the chords and bass fits inside them.
  const base = [...new Map(typed.filter((t) => overlap(t, start, end) > 0).map((t) => [formatChord(t.chord), t.chord])).values()].filter((c) => {
    const tones = chordPitchClasses(c);
    return used.every((pc) => tones.has(pc));
  });
  for (const chord of base) readings = withBase(readings, chord, used, bass, keepsSlash);

  const top = readings[0];
  if (top && chords.length > 0) {
    const coloured = colourWithMelody(top, base.includes(baseOf(base, top)!) ? chordPitchClasses(top.chord) : new Set(used), notes, start, end, bass);
    if (coloured.added.length > 0) {
      readings = [coloured.reading, ...readings.filter((r) => chordKey(r) !== chordKey(coloured.reading))];
      used = [...used, ...coloured.added];
    }
  }
  return { readings: readings.slice(0, READINGS_LIMIT), counted: used.sort((a, b) => a - b), bass };
}

function baseOf(base: Chord[], reading: Reading): Chord | undefined {
  return base.find((c) => pitchClassOf(c.root) === pitchClassOf(reading.chord.root) && c.quality.id === reading.chord.quality.id);
}

/** Readings without a slash bass where `keeps` says no, best first, without duplicates. */
function plainBass(readings: Reading[], keeps: (r: Reading) => boolean): Reading[] {
  const seen = new Set<string>();
  return readings
    .map((r) => {
      if (!r.chord.bass || keeps(r)) return r;
      const chord: Chord = { root: r.chord.root, quality: r.chord.quality };
      // Not quite the whole penalty back: the root at the bottom still wins a tie (Am7 over C6).
      return { ...r, chord, penalty: r.penalty - PENALTY.bassNotRoot + 0.1 };
    })
    .sort((a, b) => a.penalty - b.penalty)
    .filter((r) => !seen.has(chordKey(r)) && seen.add(chordKey(r)));
}

/** Put a typed chord first (step 5). A typed slash chord keeps its own bass. */
function withBase(readings: Reading[], typed: Chord, used: PitchClass[], bass: PitchClass, keeps: (r: Reading) => boolean): Reading[] {
  const root = pitchClassOf(typed.root);
  const missing = typed.quality.degrees.filter((d) => !used.includes(mod12(root + d.semitones))).map((d) => d.label);
  const reading: Reading = {
    chord: { ...typed },
    penalty: Math.min(0, ...readings.map((r) => r.penalty)),
    missing,
    rootless: !used.includes(root),
  };
  if (!typed.bass && bass !== root && keeps(reading)) reading.chord.bass = defaultSpelling(bass);
  const same = (r: Reading) => pitchClassOf(r.chord.root) === root && r.chord.quality.id === typed.quality.id;
  return [reading, ...readings.filter((r) => !same(r))];
}

/** Held melody notes may add to the chord on its own root (step 6). */
function colourWithMelody(top: Reading, tones: Set<PitchClass>, notes: Occurrence[], start: Tick, end: Tick, bass: PitchClass): { reading: Reading; added: PitchClass[] } {
  const beats = (end - start) / TICKS_PER_BEAT;
  const held = [...lineWeights(notes, ['lead'], start, end)]
    .filter(([pc, weight]) => !tones.has(pc) && weight / beats >= WEIGHT.threshold)
    .sort((a, b) => b[1] - a[1]);
  const root = pitchClassOf(top.chord.root);
  let reading = top;
  const added: PitchClass[] = [];
  for (const [pc] of held) {
    const all = [...tones, ...added, pc];
    const next = readChord({ pitchClasses: all, bass }, Infinity).find((r) => pitchClassOf(r.chord.root) === root);
    // Only real additions: not a chord that needs a 3rd or 7th nobody plays (C7♭9 from C and D♭).
    if (!next || next.missing.some((label) => label !== '5' && !top.missing.includes(label))) continue;
    const chord: Chord = { root: top.chord.root, quality: next.chord.quality };
    if (top.chord.bass) chord.bass = top.chord.bass;
    reading = { ...next, chord };
    added.push(pc);
  }
  return { reading, added };
}

/** Identity of a reading's chord: root, quality and bass. */
function chordKey(reading: Reading): string {
  const { root, quality, bass } = reading.chord;
  return `${pitchClassOf(root)}:${quality.id}:${bass ? pitchClassOf(bass) : ''}`;
}

/** Split a stretch at the half bar where the bass settles on a note that makes another chord (step 3). */
function splitByBass(collected: Collected, stretch: Stretch): Stretch[] {
  const half = Math.floor(stretch.start / TICKS_PER_BAR) * TICKS_PER_BAR + TICKS_PER_BAR / 2;
  if (half - stretch.start < TICKS_PER_BEAT || stretch.end - half < TICKS_PER_BEAT) return [stretch];
  const before = bassIn(collected.notes, stretch.start, half);
  const after = bassIn(collected.notes, half, stretch.end);
  const settled = (b: typeof before) => b.principal !== null && b.shares.get(b.principal)! >= WEIGHT.settled;
  if (!settled(before) || !settled(after) || before.principal === after.principal) return [stretch];
  const first = readStretch(collected, stretch.start, half).readings[0];
  const second = readStretch(collected, half, stretch.end).readings[0];
  if (!first || !second) return [stretch];
  const root = pitchClassOf(first.chord.root);
  // The other half of a root-and-fifth pattern, or an inversion: still the same chord.
  if (pitchClassOf(second.chord.root) === root || after.principal === mod12(root + 7)) return [stretch];
  return [
    { start: stretch.start, end: half },
    { start: half, end: stretch.end },
  ];
}

/** Whether two neighbouring stretches belong in the same span. */
function sameHarmony(a: Read, b: Read): boolean {
  if (a.readings.length === 0 && b.readings.length === 0) return a.counted.join() === b.counted.join();
  if (a.readings.length === 0 || b.readings.length === 0) return false;
  return chordKey(a.readings[0]!) === chordKey(b.readings[0]!);
}

type ReadStretch = Stretch & { read: Read };

/** Spans covering [0, songCycleTicks(song)) without gaps or overlaps, in order. */
export function analyseHarmony(song: Song): HarmonySpan[] {
  const cycle = songCycleTicks(song);
  const collected = collect(song, cycle);
  const { typed } = collected;
  const readRange = (start: Tick, end: Tick) => readStretch(collected, start, end);

  let stretches: ReadStretch[] = chordStretches(collected.notes, typed, cycle)
    .flatMap((s) => splitByBass(collected, s))
    .map((s) => ({ ...s, read: readRange(s.start, s.end) }));

  /** Join neighbours with the same top reading (step 8), keeping the shared reading first. */
  const join = (list: ReadStretch[]) => {
    const out: ReadStretch[] = [];
    for (const st of list) {
      const last = out.at(-1);
      if (last && sameHarmony(last.read, st.read)) {
        const top = last.read.readings[0];
        let whole = readRange(last.start, st.end);
        if (top) whole = { ...whole, readings: [top, ...whole.readings.filter((r) => chordKey(r) !== chordKey(top))].slice(0, READINGS_LIMIT) };
        else whole = last.read;
        out[out.length - 1] = { start: last.start, end: st.end, read: whole };
      } else {
        out.push({ ...st });
      }
    }
    return out;
  };

  const typedAt = (tick: Tick) => typed.find((t) => t.start <= tick && tick < t.end)?.chord ?? null;
  const typedName = (tick: Tick) => {
    const chord = typedAt(tick);
    return chord ? formatChord(chord) : '';
  };
  /**
   * A stretch with no reading whose notes fit the chord next to it belongs to that chord, as
   * long as both sit under the same typed chord (a gap never crosses into another typed chord).
   */
  const fits = (inner: ReadStretch, outer: ReadStretch | undefined) => {
    const top = outer?.read.readings[0];
    if (!outer || !top || typedName(inner.start) !== typedName(outer.start)) return false;
    const tones = chordPitchClasses(top.chord);
    return inner.read.counted.every((pc) => tones.has(pc));
  };
  const absorb = (list: ReadStretch[]) => {
    const out: ReadStretch[] = [];
    for (let i = 0; i < list.length; i++) {
      const st = list[i]!;
      const last = out.at(-1);
      const next = list[i + 1];
      // A bass note on the root of the chord that follows starts that chord, stab or no stab yet.
      const leads = next?.read.readings[0] && st.read.bass === pitchClassOf(next.read.readings[0].chord.root) && fits(st, next);
      const stays = last?.read.readings[0] && st.read.bass === pitchClassOf(last.read.readings[0].chord.root);
      if (st.read.readings.length === 0 && next && leads && !stays) list[i + 1] = { ...next, start: st.start };
      else if (st.read.readings.length === 0 && last && fits(st, last)) last.end = st.end;
      else if (st.read.readings.length === 0 && next && fits(st, next)) list[i + 1] = { ...next, start: st.start };
      else out.push({ ...st });
    }
    return out;
  };

  stretches = join(absorb(join(stretches)));

  return stretches.map((st) => ({
    start: st.start,
    end: st.end,
    readings: corrected(st, collected.overrides),
    counted: st.read.counted,
    bass: st.read.bass,
    base: typedAt(st.start),
  }));
}

/**
 * Your correction first, where you rejected exactly this reading (step 9). When the music changes
 * so the app would read something else, the correction no longer applies.
 */
function corrected(st: ReadStretch, overrides: ReadingOverride[]): Reading[] {
  const { readings } = st.read;
  const top = readings[0];
  if (!top) return readings;
  const rejected = formatChord(top.chord);
  const override = overrides.find((o) => o.instead === rejected && overlap(o, st.start, st.end) >= (st.end - st.start) / 2);
  if (!override) return readings;
  const chord = fromChordRef(override.chord);
  return [{ chord, penalty: top.penalty, missing: [], rootless: false }, ...readings.filter((r) => formatChord(r.chord) !== formatChord(chord))];
}
