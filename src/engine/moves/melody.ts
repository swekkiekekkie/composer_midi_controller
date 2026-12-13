/**
 * Moves on a melody (M1 to M8 in docs/05), each on everything you selected in one action (FR-M5).
 *
 * A melody is one note at a time here. A move gets the notes you selected, in order, and what it needs
 * to know about the chords, and gives back the notes that should be there instead. Notes between two
 * others take their time from the first one, at most half of it, so your rhythm stays recognisable.
 */

import { pitchFit } from '../analysis/fit';
import { isMinor } from '../analysis/roles';
import { TICKS_PER_BAR, TICKS_PER_BEAT, TICKS_PER_STEP, type Tick } from '../model/time';
import { chordPitchClasses, chordTones, type Chord } from '../theory/chord';
import type { Key } from '../theory/key';
import { scaleOf } from '../theory/key';
import { LETTERS, letterIndex, mod12, pitchClassOf, type Midi, type PitchClass } from '../theory/pitch';
import type { Why } from './why';

const EIGHTH = 2 * TICKS_PER_STEP;

export interface MelodyNote {
  pitch: Midi;
  start: Tick;
  duration: Tick;
  velocity: number;
}

export interface MelodyContext {
  /** The selected stretch. */
  start: Tick;
  end: Tick;
  chordAt: (tick: Tick) => Chord | null;
  key: Key | null;
}

export interface MelodyMove {
  id: string;
  family: 'between' | 'timing' | 'idea' | 'less';
  name: string;
  hint: string;
  needs: string;
  why: Why;
  /** Null when it can't do anything here. */
  change: (line: MelodyNote[], ctx: MelodyContext) => MelodyNote[] | null;
}

/**
 * The seven notes that fit at a moment: the key's, but where the chord has another version of a note,
 * the chord wins. In C, over A7, it has C♯ and no C.
 */
export function scaleAt(chord: Chord | null, key: Key | null): Set<PitchClass> {
  const own: Key | null = key ?? (chord && { tonic: chord.root, mode: isMinor(chord) ? 'minor' : 'major' });
  if (!own) return new Set([0, 2, 4, 5, 7, 9, 11]);
  const scale = scaleOf(own).map((pc, i) => ({ pc, letter: LETTERS[(letterIndex(own.tonic.letter) + i) % 7]! }));
  const tones = chord ? chordTones(chord) : [];
  const inChord = new Set(tones.map(pitchClassOf));
  // A♭ takes the place of A, and not of G.
  const replaced = new Set(tones.filter((t) => !scale.some((n) => n.pc === pitchClassOf(t))).map((t) => t.letter));
  return new Set([...inChord, ...scale.filter((n) => inChord.has(n.pc) || !replaced.has(n.letter)).map((n) => n.pc)]);
}

/** The next note of a scale, `steps` up or down. From outside the scale, the first step lands in it. */
export function stepIn(scale: Set<PitchClass>, pitch: Midi, steps: number): Midi {
  let p = pitch;
  for (let left = Math.abs(steps); left > 0; left--) {
    do p += Math.sign(steps);
    while (!scale.has(mod12(p)));
  }
  return p;
}

const soft = (velocity: number) => Math.max(1, Math.round(velocity * 0.88));
const bar = (tick: Tick) => Math.floor(tick / TICKS_PER_BAR);

/** A long note that rubs against its chord moves to the nearest chord note. A short one only to the scale. */
function fitted(notes: MelodyNote[], ctx: MelodyContext): MelodyNote[] {
  return notes.map((n) => {
    const chord = ctx.chordAt(n.start);
    if (!chord) return n;
    const long = n.duration >= EIGHTH && (n.start % TICKS_PER_BEAT === 0 || n.duration >= TICKS_PER_BEAT);
    const scale = scaleAt(chord, ctx.key);
    if (scale.has(mod12(n.pitch)) && !(long && pitchFit(n.pitch, chord) === 'clash')) return n;
    const ok = (p: Midi) => (long ? chordPitchClasses(chord) : scale).has(mod12(p));
    const pitch = [0, -1, 1, -2, 2, -3, 3].map((d) => n.pitch + d).find(ok);
    return { ...n, pitch: pitch ?? n.pitch };
  });
}

/**
 * Put notes just before others. `lead` gives the pitches that lead from one note into the next, in
 * order. The first note of what you selected has nothing before it, so with `delay` it comes later itself.
 */
function before(line: MelodyNote[], lead: (to: MelodyNote, from: MelodyNote | null) => Midi[], options: { every?: number; delay?: boolean; whole?: boolean; main?: boolean } = {}): MelodyNote[] | null {
  let result = line.map((n) => ({ ...n }));
  const added: MelodyNote[] = [];
  let count = 0;
  const fits = (room: Tick, n: number) => [EIGHTH, TICKS_PER_STEP].find((unit) => unit * n <= room / 2);
  const after = line.map((_, i) => i).slice(1);
  // The notes the melody is about, and not the short ones between them.
  const strong = after.filter((i) => line[i]!.start % TICKS_PER_BEAT === 0 || line[i]!.duration >= TICKS_PER_BEAT);
  const targets = options.delay && line.length === 1 ? [0] : options.main && strong.length ? strong : after;
  const notes = [...result];
  targets.forEach((i, order) => {
    if (options.every && targets.length > 2 && order % options.every !== 1) return;
    const to = notes[i]!;
    const from = i > 0 ? notes[i - 1]! : null;
    const pitches = lead(line[i]!, from && line[i - 1]!);
    if (pitches.length === 0) return;
    if (!from) {
      const unit = [TICKS_PER_BEAT / 2, TICKS_PER_STEP].find((u) => u * pitches.length <= to.duration / 2);
      if (!unit) return;
      pitches.forEach((pitch, k) => added.push({ pitch, start: to.start + k * unit, duration: unit, velocity: soft(to.velocity) }));
      to.start += unit * pitches.length;
      to.duration -= unit * pitches.length;
    } else {
      const room = line[i]!.start - line[i - 1]!.start;
      let wanted = pitches;
      let unit = fits(room, wanted.length);
      if (!unit && options.whole) {
        // It takes the place of the short notes that were there, if something is left before them.
        const begin = to.start - EIGHTH * pitches.length;
        const last = notes.slice(0, i).filter((n) => n.start < begin).at(-1);
        if (!last) return;
        last.duration = Math.min(last.duration, begin - last.start);
        result = result.filter((n) => n.start < begin || n.start >= to.start);
        pitches.forEach((pitch, k) => added.push({ pitch, start: begin + k * EIGHTH, duration: EIGHTH, velocity: soft(to.velocity) }));
        count++;
        return;
      }
      // Too many for the room: only the last ones, which lead in.
      while (!unit && wanted.length > 1) {
        wanted = wanted.slice(1);
        unit = fits(room, wanted.length);
      }
      if (!unit) return;
      const start = line[i]!.start - unit * wanted.length;
      from.duration = Math.min(from.duration, start - from.start);
      wanted.forEach((pitch, k) => added.push({ pitch, start: start + k * unit, duration: unit, velocity: soft(to.velocity) }));
    }
    count++;
  });
  return count ? [...result, ...added].sort((a, b) => a.start - b.start) : null;
}

/** Every note strictly between two pitches that `ok` allows, going from the first to the second. */
function path(from: Midi, to: Midi, ok: (p: Midi) => boolean): Midi[] {
  const dir = Math.sign(to - from);
  const result: Midi[] = [];
  if (dir === 0) return result;
  for (let p = from + dir; p !== to; p += dir) if (ok(p)) result.push(p);
  return result;
}

/** In the middle of each note that's long enough, a step away and back. */
function wave(line: MelodyNote[], away: (n: MelodyNote) => Midi): MelodyNote[] | null {
  let count = 0;
  const result = line.flatMap((n) => {
    if (n.duration < 3 * TICKS_PER_STEP) return [n];
    const unit = n.duration >= 2 * TICKS_PER_BEAT ? EIGHTH : TICKS_PER_STEP;
    // It goes away just before the last beat of a long note, and early in a short one.
    const first = Math.max(unit, n.duration - TICKS_PER_BEAT - unit);
    if (n.duration - first - unit < TICKS_PER_STEP) return [n];
    count++;
    return [
      { ...n, duration: first },
      { ...n, pitch: away(n), start: n.start + first, duration: unit, velocity: soft(n.velocity) },
      { ...n, start: n.start + first + unit, duration: n.duration - first - unit },
    ];
  });
  return count ? result : null;
}

/** The second half of what you selected, made out of the first half. */
function fromFirstHalf(change: (motif: MelodyNote[], ctx: MelodyContext, half: Tick) => MelodyNote[]): MelodyMove['change'] {
  return (line, ctx) => {
    const half = (ctx.end - ctx.start) / 2;
    const motif = line.filter((n) => n.start < ctx.start + half);
    if (motif.length < 2 || half < 2 * TICKS_PER_BEAT) return null;
    const first = motif.map((n) => ({ ...n, duration: Math.min(n.duration, ctx.start + half - n.start) }));
    const answer = change(first, ctx, half)
      .filter((n) => n.start >= ctx.start + half && n.start < ctx.end)
      .map((n) => ({ ...n, duration: Math.min(n.duration, ctx.end - n.start) }));
    return answer.length ? [...first, ...fitted(answer, ctx)] : null;
  };
}
const later = (notes: MelodyNote[], by: Tick) => notes.map((n) => ({ ...n, start: n.start + by }));
const inScale = (n: MelodyNote, ctx: MelodyContext, steps: number) => stepIn(scaleAt(ctx.chordAt(n.start), ctx.key), n.pitch, steps);
const HALF_NEEDS = 'Needs at least 2 notes in the first half of what you selected, and at least 4 beats in all.';

/** The note that feels like the end: home, or the root of the chord that's there. */
const homeNear = (pitch: Midi, pc: PitchClass) => [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, 6].map((d) => pitch + d).find((p) => mod12(p) === pc)!;

export const MELODY_MOVES: MelodyMove[] = [
  // ——— Between your notes ———
  {
    id: 'passing', // M1
    family: 'between',
    name: 'Walk to the next note',
    hint: 'Fills the jump between two notes with the notes of the scale in between.',
    needs: 'Needs two notes with at least one note of the scale between them.',
    why: { why: 'A jump turns into steps, and a voice likes steps. The notes in between are short and lead somewhere, so they don’t have to fit the chord. Musicians call them passing tones.', when: 'On a skeleton of long notes, it’s the quickest way to something you can sing.', careful: 'Do it everywhere and nothing stands out any more. Select the places where you want it.' },
    change: (line, ctx) => before(line, (to, from) => (from ? path(from.pitch, to.pitch, (p) => scaleAt(ctx.chordAt(from.start), ctx.key).has(mod12(p))) : [])),
  },
  {
    id: 'chromatic',
    family: 'between',
    name: 'Slide to the next note',
    hint: 'Up to three notes in half steps, right into the next one.',
    needs: 'Needs two notes at least a whole tone apart.',
    why: { why: 'Half steps are the smallest there are. A row of them has a clear direction, whatever the key is.', when: 'For a bluesy or jazzy slide.', careful: 'On long notes it sounds wrong. Keep them short.' },
    change: (line) => before(line, (to, from) => (from ? path(from.pitch, to.pitch, () => true).slice(-3) : [])),
  },
  {
    id: 'approach',
    family: 'between',
    name: 'From just below',
    hint: 'A short note, a half step lower, just before each note.',
    needs: 'Needs two notes with room between them, or one note of at least half a beat.',
    why: { why: 'The smallest step up pulls hardest. The short note makes the next one land.', when: 'In jazz, funk and blues, before notes on a strong beat.' },
    change: (line) => before(line, (to, from) => (from?.pitch === to.pitch - 1 ? [] : [to.pitch - 1]), { delay: true, main: true }),
  },
  {
    id: 'approach-above',
    family: 'between',
    name: 'From just above',
    hint: 'A short note, a step higher, just before each note.',
    needs: 'Needs two notes with room between them, or one note of at least half a beat.',
    why: { why: 'Coming from above sounds like leaning on a note and letting go. It’s softer than from below.', when: 'For singing lines.' },
    change: (line, ctx) => before(line, (to, from) => { const above = inScale(to, ctx, 1); return from?.pitch === above ? [] : [above]; }, { delay: true, main: true }),
  },
  {
    id: 'circle', // M4
    family: 'between',
    name: 'Circle in, from above',
    hint: 'The note above, the half step below, and then the note itself. Not everywhere: about one in three.',
    needs: 'Needs a note with at least half a beat before it, or one long note.',
    why: { why: 'You hear both neighbours first, so you know where it’s going before it’s there. Jazz musicians call this an enclosure.', when: 'On notes you want to hit, often on beat 1 or 3.', careful: 'It’s the sound of bebop, and it’s easily too much. That’s why it only does a few of your notes. Select one note to choose yourself.' },
    change: (line, ctx) => before(line, (to) => [inScale(to, ctx, 1), to.pitch - 1], { every: 3, delay: true, whole: true, main: true }),
  },
  {
    id: 'circle-below',
    family: 'between',
    name: 'Circle in, from below',
    hint: 'The half step below, the note above, and then the note itself. About one in three.',
    needs: 'Needs a note with at least half a beat before it, or one long note.',
    why: { why: 'The same as from above, the other way round. It falls into the note where the other one climbs into it.', when: 'On notes you want to hit.', careful: 'It’s easily too much. Select one note to choose yourself.' },
    change: (line, ctx) => before(line, (to) => [to.pitch - 1, inScale(to, ctx, 1)], { every: 3, delay: true, whole: true, main: true }),
  },
  {
    id: 'wave-up', // M2
    family: 'between',
    name: 'Up and back',
    hint: 'Long notes go a step up for a moment and come back.',
    needs: 'Needs notes of at least three 16ths.',
    why: { why: 'The note stays the most important one, and still something happens. Musicians call it a neighbour note.', when: 'When a long note stands still.' },
    change: (line, ctx) => wave(line, (n) => inScale(n, ctx, 1)),
  },
  {
    id: 'wave-down',
    family: 'between',
    name: 'Down and back',
    hint: 'Long notes go a step down for a moment and come back.',
    needs: 'Needs notes of at least three 16ths.',
    why: { why: 'The note stays the most important one, and still something happens.', when: 'When a long note stands still.' },
    change: (line, ctx) => wave(line, (n) => inScale(n, ctx, -1)),
  },
  {
    id: 'hold-on', // M3
    family: 'between',
    name: 'Hold on, then fall',
    hint: 'A note stays a beat longer than its chord, and then falls to the next one.',
    needs: 'Needs a note that steps down when the chord changes.',
    why: { why: 'The chord changes and the melody doesn’t come along yet. That rubs, and when it gives in a beat later, it’s a relief. Musicians call it a suspension.', when: 'In slow and soulful melodies.', careful: 'It needs a note that steps down. In other places it’s just late.' },
    change: (line, ctx) => {
      const result = line.map((n) => ({ ...n }));
      let count = 0;
      for (let i = 1; i < line.length; i++) {
        const from = line[i - 1]!;
        const to = line[i]!;
        const fall = from.pitch - to.pitch;
        const old = ctx.chordAt(from.start);
        const chord = ctx.chordAt(to.start);
        if ((fall !== 1 && fall !== 2) || !old || !chord || old === chord || chordPitchClasses(chord).has(mod12(from.pitch))) continue;
        const by = [TICKS_PER_BEAT, EIGHTH].find((b) => b <= to.duration / 2);
        if (!by) continue;
        result[i - 1]!.duration = to.start + by - from.start;
        result[i]!.start += by;
        result[i]!.duration -= by;
        count++;
      }
      return count ? result : null;
    },
  },

  // ——— Timing ———
  {
    id: 'early',
    family: 'timing',
    name: 'First notes early',
    hint: 'The first note of each bar comes half a beat earlier.',
    needs: 'Needs a note on the first beat of a bar, with room before it.',
    why: { why: 'You expect it on the beat, so early it pulls you forward. Singers and players do it all the time.', when: 'When a melody sounds like a doorbell.', careful: 'Early everywhere is just on time again.' },
    change: (line, ctx) => {
      let count = 0;
      const result = line.map((n) => ({ ...n }));
      result.forEach((n, i) => {
        const last = result[i - 1];
        if (n.start % TICKS_PER_BAR !== 0 || n.start - EIGHTH < ctx.start || (last && last.start >= n.start - EIGHTH)) return;
        if (last) last.duration = Math.min(last.duration, n.start - EIGHTH - last.start);
        n.start -= EIGHTH;
        n.duration += EIGHTH;
        count++;
      });
      return count ? result : null;
    },
  },
  {
    id: 'late',
    family: 'timing',
    name: 'Wait for it',
    hint: 'Each bar starts with half a beat of silence, and its first note comes after that.',
    needs: 'Needs a note of at least a beat at the start of a bar.',
    why: { why: 'A melody that starts after the beat sounds like an answer to the drums.', when: 'When the melody and the kick hit at the same moment all the time.' },
    change: (line) => {
      let count = 0;
      const result = line.map((n) => {
        if (n.start % TICKS_PER_BAR !== 0 || n.duration < TICKS_PER_BEAT) return n;
        count++;
        return { ...n, start: n.start + EIGHTH, duration: n.duration - EIGHTH };
      });
      return count ? result : null;
    },
  },
  {
    id: 'shift', // M7, the whole line
    family: 'timing',
    name: 'Everything an 8th later',
    hint: 'The same melody, half a beat later. What falls off the end comes back at the start.',
    needs: 'Needs a few notes.',
    why: { why: 'The notes are the same, but others land on the beat. So other notes become important.', when: 'When you like the notes and not how they sit on the beat.' },
    change: (line, ctx) => {
      const length = ctx.end - ctx.start;
      return line
        .map((n) => ({ ...n, start: ctx.start + ((n.start - ctx.start + EIGHTH) % length) }))
        .map((n) => ({ ...n, duration: Math.min(n.duration, ctx.end - n.start) }))
        .sort((a, b) => a.start - b.start)
        .map((n, i, all) => ({ ...n, duration: Math.min(n.duration, (all[i + 1]?.start ?? Infinity) - n.start) }));
    },
  },
  {
    id: 'short',
    family: 'timing',
    name: 'Shorter notes',
    hint: 'Every note gets half its length.',
    needs: 'Needs notes longer than a 16th.',
    why: { why: 'The silence between notes is rhythm too. Short notes bounce.', when: 'With a pluck or a piano in a fast track.' },
    change: (line) => (line.some((n) => n.duration > TICKS_PER_STEP) ? line.map((n) => ({ ...n, duration: Math.max(Math.min(TICKS_PER_STEP, n.duration), Math.round(n.duration / 2 / TICKS_PER_STEP) * TICKS_PER_STEP) })) : null),
  },
  {
    id: 'long',
    family: 'timing',
    name: 'Let them ring',
    hint: 'Every note lasts until the next one.',
    needs: 'Needs notes with silence between them.',
    why: { why: 'Without gaps the notes become one line.', when: 'For singing melodies and for slow music.' },
    change: (line, ctx) => line.map((n, i) => ({ ...n, duration: Math.max(n.duration, (line[i + 1]?.start ?? ctx.end) - n.start) })),
  },

  // ——— One idea, twice ———
  {
    id: 'again',
    family: 'idea',
    name: 'Say it again',
    hint: 'The second half repeats the first, with notes moved only where they’d clash with the chord.',
    needs: HALF_NEEDS,
    why: { why: 'Twice makes it a melody. Once is just some notes.', when: 'Always worth trying first. Most hooks repeat more than you think.' },
    change: fromFirstHalf((motif, _, half) => later(motif, half)),
  },
  {
    id: 'ending', // M8
    family: 'idea',
    name: 'Question and answer',
    hint: 'The second half starts the same and comes to rest at the end.',
    needs: HALF_NEEDS,
    why: { why: 'The same beginning says it belongs together, and the new ending says it’s finished. It works best if the first half doesn’t end at home.', when: 'For a melody that goes somewhere in four bars.' },
    change: fromFirstHalf((motif, ctx, half) => {
      const whole = later(motif, half);
      const last = whole.filter((n) => n.start % TICKS_PER_BEAT === 0).at(-1) ?? whole.at(-1)!;
      const answer = whole.filter((n) => n.start <= last.start);
      const chord = ctx.chordAt(last.start);
      const home = ctx.key && (!chord || pitchFit(60 + pitchClassOf(ctx.key.tonic), chord) === 'tone') ? pitchClassOf(ctx.key.tonic) : chord ? pitchClassOf(chord.root) : 0;
      last.pitch = homeNear(last.pitch, home);
      last.duration = Math.max(last.duration, Math.min(2 * TICKS_PER_BEAT, ctx.end - last.start));
      return answer;
    }),
  },
  ...[
    [1, 'Again, a step higher', 'It rises, so it builds up.'],
    [-1, 'Again, a step lower', 'It sinks, so it calms down.'],
    [2, 'Again, a third higher', 'A bigger step up, and still clearly the same idea.'],
  ].map(
    ([steps, name, effect]): MelodyMove => ({
      id: `sequence:${steps}`, // M5
      family: 'idea',
      name: name as string,
      hint: `The second half is the first half at another height, inside the scale.`,
      needs: HALF_NEEDS,
      why: { why: `You recognise the shape and still hear something new. ${effect} Musicians call it a sequence.`, when: 'When repeating is too little and something new too much.', careful: 'Twice is nice, three times is usually enough.' },
      change: fromFirstHalf((motif, ctx, half) => later(motif, half).map((n) => ({ ...n, pitch: inScale(n, ctx, steps as number) }))),
    }),
  ),
  {
    id: 'upside-down', // M6
    family: 'idea',
    name: 'Upside down',
    hint: 'In the second half, what went up goes down, with the same rhythm and the same first note.',
    needs: HALF_NEEDS,
    why: { why: 'The rhythm keeps it recognisable, and the line answers itself.', when: 'For an answer that isn’t a repeat.' },
    change: fromFirstHalf((motif, ctx, half) => {
      const scale = scaleAt(ctx.chordAt(motif[0]!.start + half), ctx.key);
      const steps = (to: Midi, from: Midi) => path(from, to, (p) => scale.has(mod12(p))).length * Math.sign(to - from) + Math.sign(to - from);
      const first = motif[0]!.pitch;
      return later(motif, half).map((n) => ({ ...n, pitch: n.pitch === first ? first : stepIn(scale, first, -steps(n.pitch, first)) }));
    }),
  },
  {
    id: 'new-notes',
    family: 'idea',
    name: 'Same rhythm, other way round',
    hint: 'The second half has your rhythm, with the notes from last to first.',
    needs: HALF_NEEDS,
    why: { why: 'People remember the rhythm of a melody best. With the same rhythm, nearly any notes sound like they belong.', when: 'When a repeat is too literal.' },
    change: fromFirstHalf((motif, _, half) => later(motif, half).map((n, i) => ({ ...n, pitch: motif[motif.length - 1 - i]!.pitch }))),
  },
  {
    id: 'displace', // M7
    family: 'idea',
    name: 'Again, an 8th later',
    hint: 'The second half repeats the first, half a beat late.',
    needs: HALF_NEEDS,
    why: { why: 'You know how it goes by then, so you notice that it sits differently on the beat.', when: 'In jazz, breaks and techno, with a short and clear idea.' },
    change: fromFirstHalf((motif, _, half) => later(motif, half + EIGHTH)),
  },
  {
    id: 'faster',
    family: 'idea',
    name: 'Twice as fast, twice',
    hint: 'The second half plays your idea twice, in half the time.',
    needs: HALF_NEEDS,
    why: { why: 'The same notes with more energy. It sounds like a fill.', when: 'Towards the end of a loop.', careful: 'With fast notes there’s no room left.' },
    change: (line, ctx) => {
      const half = (ctx.end - ctx.start) / 2;
      if (line.filter((n) => n.start < ctx.start + half).some((n) => ((n.start - ctx.start) / 2) % (TICKS_PER_STEP / 2) !== 0)) return null;
      return fromFirstHalf((motif) => {
        const quick = motif.map((n) => ({ ...n, start: ctx.start + half + (n.start - ctx.start) / 2, duration: Math.max(TICKS_PER_STEP / 2, n.duration / 2) }));
        return [...quick, ...later(quick, half / 2)];
      })(line, ctx);
    },
  },

  // ——— Less ———
  {
    id: 'strong',
    family: 'less',
    name: 'Only the main notes',
    hint: 'Keeps the first note of each beat and lets it last, and drops what’s between.',
    needs: 'Needs more than one note in a beat.',
    why: { why: 'You hear what the melody is about. If it still works like this, it’s a good one.', when: 'When it’s too busy, and to make a simple version to start a track with.' },
    change: (line) => {
      const beats = new Set<number>();
      const kept = line.filter((n) => { const b = Math.floor(n.start / TICKS_PER_BEAT); return !beats.has(b) && beats.add(b); });
      if (kept.length === line.length) return null;
      return kept.map((n) => { const gone = line.filter((m) => !kept.includes(m) && m.start > n.start && Math.floor(m.start / TICKS_PER_BEAT) === Math.floor(n.start / TICKS_PER_BEAT)); return { ...n, duration: Math.max(n.duration, ...gone.map((g) => g.start + g.duration - n.start)) }; });
    },
  },
  {
    id: 'one-per-bar',
    family: 'less',
    name: 'One note per bar',
    hint: 'Only the first note of each bar, held.',
    needs: 'Needs more than one note in a bar.',
    why: { why: 'This is the skeleton of your melody. You can dress it again in another way.', when: 'To start over without losing the idea.' },
    change: (line, ctx) => {
      const kept = line.filter((n, i) => i === 0 || bar(n.start) !== bar(line[i - 1]!.start));
      return kept.length === line.length ? null : kept.map((n, i) => ({ ...n, duration: (kept[i + 1]?.start ?? ctx.end) - n.start }));
    },
  },
  {
    id: 'breathe',
    family: 'less',
    name: 'Leave room at the end',
    hint: 'Every second bar has silence in its last beat and a half.',
    needs: 'Needs notes near the end of a second bar.',
    why: { why: 'A singer has to breathe. The silence makes you hear what came before as one sentence, and gives other lanes a turn.', when: 'When a melody never stops.' },
    change: (line) => {
      const silent = (tick: Tick) => bar(tick) % 2 === 1 && tick % TICKS_PER_BAR >= TICKS_PER_BAR - 3 * EIGHTH;
      const limit = (n: MelodyNote) => { const b = bar(n.start); const stop = (b % 2 === 1 ? b : b + 1) * TICKS_PER_BAR + TICKS_PER_BAR - 3 * EIGHTH; return Math.max(TICKS_PER_STEP, Math.min(n.duration, stop - n.start)); };
      const result = line.filter((n) => !silent(n.start)).map((n) => ({ ...n, duration: limit(n) }));
      return result.length === line.length && result.every((n, i) => n.duration === line[i]!.duration) ? null : result;
    },
  },
];
