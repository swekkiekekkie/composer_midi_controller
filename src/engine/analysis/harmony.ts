/**
 * Effective harmony (P3, FR-A1, FR-A2): what all sounding lanes add up to, summarised per span.
 *
 * The approach, kept simple so every step can be explained:
 *
 * 1. Every lane that isn't muted or drums plays its current pattern on repeat over the song
 *    cycle (the longest pattern), exactly as playback does: notes past a shortened pattern are
 *    silent, and notes are cut at the pattern end.
 * 2. Beat by beat, each pitch class gets a weight: how much of the beat it sounds, times a
 *    factor. Lead lanes count a little less than chords and bass, and a short note off the beat
 *    counts much less, so a passing note doesn't turn C into C7 (P3, "which notes count?").
 * 3. A pitch class counts (is structural) in a beat when its weight reaches a threshold. The
 *    bass is the lowest counted note, taken from bass and chords lanes before lead lanes.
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
 * 7. A melody alone has one note at a time, so a beat can't be read. Where a whole bar has at
 *    most one counted note per beat, the bar's notes are read together instead: D F A outlines
 *    D minor (S3, P3 "melody first needs no special case").
 * 8. Neighbouring beats with the same top reading (or silence with the same notes) merge into
 *    one span, so the reading doesn't flicker. The span's alternatives are read again from the
 *    whole span, but the shared top reading stays first.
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

function addTo(target: Sounding, source: Sounding): void {
  for (const [pc, w] of source.weights) target.weights.set(pc, (target.weights.get(pc) ?? 0) + w);
  for (const [pc, p] of source.lowMain) target.lowMain.set(pc, Math.min(p, target.lowMain.get(pc) ?? Infinity));
  for (const [pc, p] of source.lowLead) target.lowLead.set(pc, Math.min(p, target.lowLead.get(pc) ?? Infinity));
  for (const [pc, p] of source.lowBass) target.lowBass.set(pc, Math.min(p, target.lowBass.get(pc) ?? Infinity));
  for (const [key, chord] of source.hints) target.hints.set(key, chord);
}

/** Per-beat sounding over the cycle. */
function beatSoundings(song: Song, cycle: Tick): Sounding[] {
  const beats = Array.from({ length: Math.ceil(cycle / TICKS_PER_BEAT) }, emptySounding);
  for (const lane of song.lanes) {
    if (lane.muted || lane.function === 'drums') continue;
    const pattern = currentPattern(lane);
    const length = patternTicks(pattern);
    const isLead = lane.function === 'lead';
    if (lane.function === 'chords') {
      for (const span of pattern.chordSpans) {
        if (span.start >= length) continue;
        const chord = fromChordRef(span.chord);
        const key = formatChord(chord);
        for (let offset = 0; offset < cycle; offset += length) {
          const end = Math.min(offset + Math.min(span.end, length), cycle);
          for (let b = Math.floor((offset + span.start) / TICKS_PER_BEAT); b * TICKS_PER_BEAT < end && b < beats.length; b++) {
            beats[b]!.hints.set(key, chord);
          }
        }
      }
    }
    for (const note of pattern.notes) {
      if (note.start >= length) continue; // beyond a shortened pattern: silent
      const noteEnd = Math.min(note.start + note.duration, length);
      let factor = isLead ? WEIGHT.lead : WEIGHT.chordsOrBass;
      // A short offbeat note in a chords lane is a stab, not a passing note.
      if (lane.function !== 'chords' && note.start % TICKS_PER_BEAT !== 0 && noteEnd - note.start <= TICKS_PER_STEP) factor *= WEIGHT.passing;
      const pc = mod12(note.pitch);
      for (let offset = 0; offset < cycle; offset += length) {
        const start = offset + note.start;
        const end = Math.min(offset + noteEnd, cycle);
        for (let b = Math.floor(start / TICKS_PER_BEAT); b * TICKS_PER_BEAT < end && b < beats.length; b++) {
          const overlap = Math.min(end, (b + 1) * TICKS_PER_BEAT) - Math.max(start, b * TICKS_PER_BEAT);
          if (overlap <= 0) continue;
          const beat = beats[b]!;
          beat.weights.set(pc, (beat.weights.get(pc) ?? 0) + (overlap / TICKS_PER_BEAT) * factor);
          const lows = isLead ? beat.lowLead : beat.lowMain;
          lows.set(pc, Math.min(note.pitch, lows.get(pc) ?? Infinity));
          if (lane.function === 'bass') beat.lowBass.set(pc, Math.min(note.pitch, beat.lowBass.get(pc) ?? Infinity));
        }
      }
    }
  }
  return beats;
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

/** Spans covering [0, songCycleTicks(song)) without gaps or overlaps, in order. */
export function analyseHarmony(song: Song): HarmonySpan[] {
  const cycle = songCycleTicks(song);
  const beats = beatSoundings(song, cycle);
  const reads = beats.map((b) => read(b, 1));

  // Step 7: read a melody-only bar as a whole.
  const beatsPerBar = TICKS_PER_BAR / TICKS_PER_BEAT;
  for (let bar = 0; bar * beatsPerBar < beats.length; bar++) {
    const range = Array.from({ length: beatsPerBar }, (_, i) => bar * beatsPerBar + i).filter((b) => b < beats.length);
    if (range.some((b) => reads[b]!.counted.length > 1) || range.every((b) => reads[b]!.counted.length === 0)) continue;
    const sum = emptySounding();
    for (const b of range) addTo(sum, beats[b]!);
    const whole = read(sum, 1);
    if (whole.readings.length) for (const b of range) reads[b] = whole;
  }

  const spans: HarmonySpan[] = [];
  let first = 0;
  for (let i = 1; i <= beats.length; i++) {
    if (i < beats.length && sameHarmony(reads[first]!, reads[i]!)) continue;

    const count = i - first;
    const shared = reads[first]!;
    let whole = shared;
    if (count > 1) {
      const sum = emptySounding();
      for (let b = first; b < i; b++) addTo(sum, beats[b]!);
      whole = read(sum, count);
      const top = shared.readings[0];
      if (top && (!whole.readings[0] || chordKey(whole.readings[0]) !== chordKey(top))) {
        // Keep the beats' shared reading first, for stability.
        const rest = whole.readings.filter((r) => chordKey(r) !== chordKey(top));
        whole = { ...whole, readings: [top, ...rest].slice(0, READINGS_LIMIT) };
      }
      if (!top) whole = shared;
    }
    spans.push({
      start: first * TICKS_PER_BEAT,
      end: Math.min(i * TICKS_PER_BEAT, cycle),
      readings: whole.readings,
      counted: whole.counted,
      bass: whole.bass,
      base: beats[first]!.hints.values().next().value ?? null,
    });
    first = i;
  }
  return spans;
}
