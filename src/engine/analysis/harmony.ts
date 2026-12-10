/**
 * Effective harmony (P3, FR-A1, FR-A2): what all sounding lanes add up to, summarised per span.
 *
 * The approach, kept simple so every step can be explained:
 *
 * 1. Every lane that isn't muted or drums plays its current pattern on repeat over the song
 *    cycle (the longest pattern), exactly as playback does: notes past a shortened pattern are
 *    silent, and notes are cut at the pattern end.
 * 2. The cycle is cut wherever the pitch classes sounding in the chords and bass lanes change,
 *    to the 16th, so two chords a bar, or a chord pushed an 8th early, each get their own
 *    stretch. Silence between stabs isn't a change: the chord rings on. Typed chord edges and bar
 *    lines are cuts too. A melody doesn't cut: it moves faster than the harmony.
 * 3. In each stretch, each pitch class gets a weight: how much of the stretch it sounds, times a
 *    factor. Lead lanes count a little less than chords and bass, and a short note off the beat
 *    counts much less, so a passing note doesn't turn C into C7 (P3, "which notes count?"). A
 *    pitch class counts (is structural) when its weight reaches a threshold. The bass is the
 *    lowest counted note, taken from bass and chords lanes before lead lanes.
 * 4. The counted notes are read as chords (readings.ts). If no chord holds them all, the
 *    weakest note is set aside as a non-chord tone and the rest are read again.
 * 5. Chords you typed in a chords lane are base chords (P3): you said what the music is based
 *    on. Where what sounds fits inside such a chord, it goes first, and the plain reading stays
 *    as an alternative. C E G A under a typed C6 reads C6 (not Am7); C E G B under a typed Am9
 *    reads Am9, "or Cmaj7". A slash bass is shown only when a bass lane plays it, not when a
 *    voicing happens to have another chord tone at the bottom. Where the other lanes take the
 *    harmony outside the typed chord, the plain reading wins.
 * 6. Without a bass lane playing, no reading gets a slash bass: the lowest note of a voicing or
 *    a melody isn't a bass line. With one, the bass lane's note decides.
 * 7. A melody alone (no chords or bass sounding) is read a bar at a time, each note counting by
 *    how many beats it lasts: D F A outlines D minor (S3, P3 "melody first needs no special
 *    case").
 * 8. Neighbouring stretches with the same top reading merge into one span, so the reading
 *    doesn't flicker. A stretch with no reading whose notes fit the chord beside it (a lone bass
 *    note between stabs) joins that chord. The span's alternatives are read again from the whole
 *    span, but the shared top reading stays first.
 */

import { TICKS_PER_BAR, TICKS_PER_BEAT, TICKS_PER_STEP, type Tick } from '../model/time';
import { currentPattern, patternTicks, songCycleTicks, type Song } from '../model/types';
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
  /** The pitch classes that counted as structural in this span. */
  counted: PitchClass[];
  /** The lowest structural note's pitch class, or null when nothing sounds. */
  bass: PitchClass | null;
  /** The chord typed in a chords lane over this span (a base chord, P3), if any. */
  base: Chord | null;
}

/** Weights. Exported so tests and explanations can refer to them by name. */
export const WEIGHT = {
  /** Lead lanes count a little less than chords and bass. */
  lead: 0.6,
  /** Chords and bass lanes count fully. */
  chordsOrBass: 1,
  /** Extra factor for a note starting off the beat and lasting at most one 16th: a passing note. Not for chords lanes, where that's a stab. */
  passing: 0.3,
  /** A pitch class counts when its weight per beat reaches this. */
  threshold: 0.25,
} as const;

const READINGS_LIMIT = 4;

/** What sounds in a stretch of time: weights per pitch class and the lowest pitch per pitch class. */
interface Sounding {
  weights: Map<PitchClass, number>;
  /** Lowest pitch per pitch class from bass and chords lanes. */
  lowMain: Map<PitchClass, number>;
  /** Lowest pitch per pitch class from lead lanes. */
  lowLead: Map<PitchClass, number>;
  /** Lowest pitch per pitch class from bass lanes only, to decide on a slash bass. */
  lowBass: Map<PitchClass, number>;
  /** Chords typed in chords lanes over this stretch (base chords), by symbol. */
  hints: Map<string, Chord>;
}

function emptySounding(): Sounding {
  return { weights: new Map(), lowMain: new Map(), lowLead: new Map(), lowBass: new Map(), hints: new Map() };
}


/** One note sounding once in the cycle (a pattern repeat), with its weight factor. */
interface Occurrence {
  start: Tick;
  end: Tick;
  pitch: number;
  factor: number;
  /** From a chords or bass lane: these decide where the harmony changes. */
  harmonic: boolean;
  lead: boolean;
  bass: boolean;
}

interface TypedSpan {
  start: Tick;
  end: Tick;
  chord: Chord;
}

/** Every sounding note and typed chord over the cycle, each pattern on repeat (step 1). */
function collect(song: Song, cycle: Tick): { notes: Occurrence[]; typed: TypedSpan[] } {
  const notes: Occurrence[] = [];
  const typed: TypedSpan[] = [];
  for (const lane of song.lanes) {
    if (lane.muted || lane.function === 'drums') continue;
    const pattern = currentPattern(lane);
    const length = patternTicks(pattern);
    const lead = lane.function === 'lead';
    for (let offset = 0; offset < cycle; offset += length) {
      if (lane.function === 'chords') {
        for (const span of pattern.chordSpans) {
          if (span.start >= length) continue;
          typed.push({ start: offset + span.start, end: Math.min(offset + Math.min(span.end, length), cycle), chord: fromChordRef(span.chord) });
        }
      }
      for (const note of pattern.notes) {
        if (note.start >= length) continue; // beyond a shortened pattern: silent
        const noteEnd = Math.min(note.start + note.duration, length);
        let factor = lead ? WEIGHT.lead : WEIGHT.chordsOrBass;
        // A short offbeat note is a passing note, except in a chords lane, where it's a stab.
        if (lane.function !== 'chords' && note.start % TICKS_PER_BEAT !== 0 && noteEnd - note.start <= TICKS_PER_STEP) factor *= WEIGHT.passing;
        notes.push({
          start: offset + note.start,
          end: Math.min(offset + noteEnd, cycle),
          pitch: note.pitch,
          factor,
          harmonic: !lead,
          lead,
          bass: lane.function === 'bass',
        });
      }
    }
  }
  return { notes, typed };
}

/**
 * Where the harmony may change (step 2): wherever the pitch classes sounding in the chords and
 * bass lanes change, in 16ths. Silence between stabs doesn't count as a change: the chord rings
 * on. Typed chord edges and bar lines are boundaries too.
 */
function boundaries(notes: Occurrence[], typed: TypedSpan[], cycle: Tick): Tick[] {
  const steps = Math.ceil(cycle / TICKS_PER_STEP);
  const content: string[] = [];
  for (let s = 0; s < steps; s++) {
    const from = s * TICKS_PER_STEP;
    const to = from + TICKS_PER_STEP;
    const pcs = new Set(notes.filter((n) => n.harmonic && n.start < to && n.end > from).map((n) => mod12(n.pitch)));
    content.push([...pcs].sort((x, y) => x - y).join(','));
  }
  // Carry the last chord over silence, wrapping round from the end of the loop.
  let carried = [...content].reverse().find((c) => c !== '') ?? '';
  const filled = content.map((c) => (carried = c || carried));
  const cuts = new Set<Tick>([0]);
  for (let s = 1; s < steps; s++) if (filled[s] !== filled[s - 1]) cuts.add(s * TICKS_PER_STEP);
  for (const t of typed) cuts.add(t.start).add(t.end);
  for (let bar = 0; bar < cycle; bar += TICKS_PER_BAR) cuts.add(bar);
  return [...cuts].filter((t) => t >= 0 && t < cycle).sort((x, y) => x - y);
}

/**
 * What sounds in [start, end) (step 3). Weights are in beats of sound times the factor. A
 * stretch with no chords or bass (a melody alone) is weighed per beat rather than per stretch,
 * so a melody's notes can count (step 7).
 */
function soundingIn(notes: Occurrence[], typed: TypedSpan[], start: Tick, end: Tick): { sounding: Sounding; beats: number } {
  const sounding = emptySounding();
  let harmonic = false;
  for (const n of notes) {
    const overlap = Math.min(end, n.end) - Math.max(start, n.start);
    if (overlap <= 0) continue;
    if (n.harmonic) harmonic = true;
    const pc = mod12(n.pitch);
    sounding.weights.set(pc, (sounding.weights.get(pc) ?? 0) + (overlap / TICKS_PER_BEAT) * n.factor);
    const lows = n.lead ? sounding.lowLead : sounding.lowMain;
    lows.set(pc, Math.min(n.pitch, lows.get(pc) ?? Infinity));
    if (n.bass) sounding.lowBass.set(pc, Math.min(n.pitch, sounding.lowBass.get(pc) ?? Infinity));
  }
  for (const t of typed) if (t.start < end && t.end > start) sounding.hints.set(formatChord(t.chord), t.chord);
  return { sounding, beats: harmonic ? (end - start) / TICKS_PER_BEAT : 1 };
}

interface Read {
  readings: Reading[];
  counted: PitchClass[];
  bass: PitchClass | null;
}

/** Read what sounds over `beatCount` beats. */
function read(sounding: Sounding, beatCount: number): Read {
  const counted = [...sounding.weights]
    .filter(([, w]) => w / beatCount >= WEIGHT.threshold)
    .map(([pc]) => pc)
    .sort((a, b) => a - b);
  if (counted.length === 0) return { readings: [], counted: [], bass: null };

  const lowest = (lows: Map<PitchClass, number>) => {
    let best: { pc: PitchClass; pitch: number } | null = null;
    for (const pc of counted) {
      const pitch = lows.get(pc);
      if (pitch !== undefined && (!best || pitch < best.pitch)) best = { pc, pitch };
    }
    return best?.pc ?? null;
  };
  const bass = lowest(sounding.lowMain) ?? lowest(sounding.lowLead);
  if (bass === null) return { readings: [], counted, bass: null };

  // Set aside the weakest non-bass note while no chord holds them all: a non-chord tone.
  let used = [...counted];
  let readings = readChord({ pitchClasses: used, bass }, READINGS_LIMIT);
  while (readings.length === 0 && used.length >= 3) {
    const weakest = used
      .filter((pc) => pc !== bass)
      .reduce((a, b) => ((sounding.weights.get(a) ?? 0) <= (sounding.weights.get(b) ?? 0) ? a : b));
    used = used.filter((pc) => pc !== weakest);
    readings = readChord({ pitchClasses: used, bass }, READINGS_LIMIT);
  }
  // Step 6: a slash bass only from a bass lane.
  if (![...sounding.lowBass.keys()].some((pc) => used.includes(pc))) readings = withoutSlash(readings);
  return { readings: withBaseChords(readings, sounding, used), counted: used, bass };
}

/** Readings with any slash bass removed (and its penalty), best first, without duplicates. */
function withoutSlash(readings: Reading[]): Reading[] {
  const seen = new Set<string>();
  return readings
    .map((r) => {
      if (!r.chord.bass) return r;
      const { bass: _bass, ...chord } = r.chord;
      void _bass;
      return { ...r, chord, penalty: r.penalty - PENALTY.bassNotRoot };
    })
    .sort((a, b) => a.penalty - b.penalty)
    .filter((r) => {
      const key = `${pitchClassOf(r.chord.root)}:${r.chord.quality.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

/**
 * Put a typed chord first where what sounds fits inside it (step 5). The slash bass comes from a
 * bass lane only; a typed slash chord keeps its own.
 */
function withBaseChords(readings: Reading[], sounding: Sounding, used: PitchClass[]): Reading[] {
  const bassLanePc = (() => {
    let best: { pc: PitchClass; pitch: number } | null = null;
    for (const [pc, pitch] of sounding.lowBass) if (used.includes(pc) && (!best || pitch < best.pitch)) best = { pc, pitch };
    return best?.pc ?? null;
  })();
  let result = readings;
  for (const hint of sounding.hints.values()) {
    const tones = chordPitchClasses(hint);
    if (!used.every((pc) => tones.has(pc))) continue; // the music has gone outside the typed chord
    const root = pitchClassOf(hint.root);
    const chord: Chord = { ...hint };
    if (!hint.bass) {
      delete chord.bass;
      if (bassLanePc !== null && bassLanePc !== root) chord.bass = defaultSpelling(bassLanePc);
    }
    const missing = hint.quality.degrees.filter((d) => !used.includes(mod12(root + d.semitones))).map((d) => d.label);
    const base: Reading = { chord, penalty: Math.min(0, ...result.map((r) => r.penalty)), missing, rootless: !used.includes(root) };
    const same = (r: Reading) => pitchClassOf(r.chord.root) === root && r.chord.quality.id === hint.quality.id;
    result = [base, ...result.filter((r) => !same(r))].slice(0, READINGS_LIMIT);
  }
  return result;
}

/** Identity of a reading's chord: root, quality and bass. */
function chordKey(reading: Reading): string {
  const { root, quality, bass } = reading.chord;
  return `${pitchClassOf(root)}:${quality.id}:${bass ? pitchClassOf(bass) : ''}`;
}

/** Whether two neighbouring beats belong in the same span. */
function sameHarmony(a: Read, b: Read): boolean {
  if (a.readings.length === 0 && b.readings.length === 0) return a.counted.join() === b.counted.join();
  if (a.readings.length === 0 || b.readings.length === 0) return false;
  return chordKey(a.readings[0]!) === chordKey(b.readings[0]!);
}

interface Stretch {
  start: Tick;
  end: Tick;
  read: Read;
}

/** Spans covering [0, songCycleTicks(song)) without gaps or overlaps, in order. */
export function analyseHarmony(song: Song): HarmonySpan[] {
  const cycle = songCycleTicks(song);
  const { notes, typed } = collect(song, cycle);
  const cuts = boundaries(notes, typed, cycle);
  const readRange = (start: Tick, end: Tick) => {
    const { sounding, beats } = soundingIn(notes, typed, start, end);
    return read(sounding, beats);
  };

  let stretches: Stretch[] = cuts.map((start, i) => {
    const end = cuts[i + 1] ?? cycle;
    return { start, end, read: readRange(start, end) };
  });

  /** Join neighbours with the same top reading (step 8), keeping the shared reading first. */
  const join = (list: Stretch[]) => {
    const out: Stretch[] = [];
    for (const st of list) {
      const last = out.at(-1);
      if (last && sameHarmony(last.read, st.read)) {
        const top = last.read.readings[0];
        let whole = readRange(last.start, st.end);
        if (top) {
          const rest = whole.readings.filter((r) => chordKey(r) !== chordKey(top));
          whole = { ...whole, readings: [top, ...rest].slice(0, READINGS_LIMIT) };
        } else {
          whole = last.read;
        }
        out[out.length - 1] = { start: last.start, end: st.end, read: whole };
      } else {
        out.push({ ...st });
      }
    }
    return out;
  };

  /** The chord typed where a stretch starts, as a key. */
  const baseAt = (tick: Tick) => {
    const t = typed.find((t) => t.start <= tick && tick < t.end);
    return t ? formatChord(t.chord) : '';
  };
  /**
   * A stretch with no reading whose notes fit the chord next to it belongs to that chord, as
   * long as both sit under the same typed chord (a gap never crosses into another typed chord).
   */
  const fits = (inner: Stretch, outer: Stretch | undefined) => {
    const top = outer?.read.readings[0];
    if (!outer || !top || baseAt(inner.start) !== baseAt(outer.start)) return false;
    const tones = chordPitchClasses(top.chord);
    return inner.read.counted.every((pc) => tones.has(pc));
  };
  const absorb = (list: Stretch[]) => {
    const out: Stretch[] = [];
    for (let i = 0; i < list.length; i++) {
      const st = list[i]!;
      const last = out.at(-1);
      const next = list[i + 1];
      if (st.read.readings.length === 0 && last && fits(st, last)) {
        last.end = st.end;
      } else if (st.read.readings.length === 0 && next && fits(st, next)) {
        list[i + 1] = { ...next, start: st.start };
      } else {
        out.push({ ...st });
      }
    }
    return out;
  };

  stretches = join(absorb(join(stretches)));

  return stretches.map((st) => {
    const base = typed.find((t) => t.start <= st.start && st.start < t.end)?.chord ?? null;
    return {
      start: st.start,
      end: st.end,
      readings: st.read.readings,
      counted: st.read.counted,
      bass: st.read.bass,
      base,
    };
  });
}
