/** Moves on a bass line you already have: how it gets from one chord to the next, and how it moves in between. */

import { isDiminished, isMinor } from '../analysis/roles';
import { REGISTERS } from '../model/registers';
import type { Key } from '../theory/key';
import { TICKS_PER_BEAT, TICKS_PER_STEP, type Tick } from '../model/time';
import { bassClass, bassNear, bassTonePitch, type ChordRun } from '../ideas/pitches';
import { mod12, pitchClassOf, type Midi } from '../theory/pitch';
import type { Chord } from '../theory/chord';
import { MELODY_MOVES, scaleAt, stepIn, type MelodyNote } from './melody';
import type { Why } from './why';

const EIGHTH = 2 * TICKS_PER_STEP;

export interface BassContext {
  start: Tick;
  end: Tick;
  /** The chords of the whole pattern. */
  runs: ChordRun[];
  length: Tick;
  key: Key | null;
}

export interface BassMove {
  id: string;
  family: 'next' | 'move' | 'less';
  name: string;
  hint: string;
  needs: string;
  why: Why;
  change: (line: MelodyNote[], ctx: BassContext) => MelodyNote[] | null;
}

/** Where the next chord comes in, inside what you selected or right after it. At the end of the loop that's the first one. */
function arrivals({ start, end, runs, length }: BassContext): { at: Tick; chord: Chord; from: Chord; since: Tick }[] {
  return runs.flatMap((r, i) => {
    const next = runs[(i + 1) % runs.length]!;
    return r.end > start && r.end <= end && (next.start === r.end || (r.end === length && next.start === 0)) ? [{ at: r.end, chord: next.chord, from: r.chord, since: r.start }] : [];
  });
}

/** Put notes just before each new chord, in place of what was there. */
function leadIn(line: MelodyNote[], ctx: BassContext, notes: (to: Midi, chord: Chord, last: MelodyNote, from: Chord) => Midi[]): MelodyNote[] | null {
  let result = line.map((n) => ({ ...n }));
  let count = 0;
  for (const { at, chord, from, since } of arrivals(ctx)) {
    const last = result.filter((n) => n.start < at).at(-1);
    if (!last) continue;
    // What the bass plays there, so it leads to the right octave.
    const there = (result.find((n) => n.start >= at) ?? (at === ctx.length && ctx.start === 0 ? result[0] : undefined))?.pitch;
    const to = there !== undefined && mod12(there) === bassClass(chord) ? there : bassNear(bassClass(chord), last.pitch);
    const pitches = notes(to, chord, last, from);
    const begin = at - pitches.length * EIGHTH;
    if (pitches.length === 0 || !result.some((n) => n.start < begin && n.start + n.duration > since)) continue;
    result = result.filter((n) => n.start < begin || n.start >= at).map((n) => (n.start < begin ? { ...n, duration: Math.min(n.duration, begin - n.start) } : n));
    result.push(...pitches.map((pitch, i) => ({ pitch, start: begin + i * EIGHTH, duration: EIGHTH, velocity: last.velocity })));
    result.sort((a, b) => a.start - b.start);
    count++;
  }
  return count ? result : null;
}

const NEXT_NEEDS = 'Needs a chord that goes on to another one, with a note in it well before that.';
const chordAt = (ctx: BassContext, tick: Tick) => ctx.runs.find((r) => r.start <= tick && tick < r.end)?.chord ?? null;
const melody = (id: string) => MELODY_MOVES.find((m) => m.id === id)!;
/** A timing move that doesn't care about pitch. */
const timing = (id: string, family: BassMove['family'], when: string): BassMove => {
  const move = melody(id);
  return { ...move, family, why: { why: move.why.why, when }, change: (line, ctx) => move.change(line, { ...ctx, chordAt: (t) => chordAt(ctx, t) }) };
};

export const BASS_MOVES: BassMove[] = [
  {
    id: 'below',
    family: 'next',
    name: 'From just below',
    hint: 'Half a beat before each new chord, the note right below its root.',
    needs: NEXT_NEEDS,
    why: { why: 'The smallest step up pulls hardest, so the new chord feels like it had to come.', when: 'In nearly every genre with a moving bass.' },
    change: (line, ctx) => leadIn(line, ctx, (to) => [to - 1]),
  },
  {
    id: 'above',
    family: 'next',
    name: 'From just above',
    hint: 'Half a beat before each new chord, the note right above its root.',
    needs: NEXT_NEEDS,
    why: { why: 'It sinks into the new chord. That’s darker than coming from below.', when: 'In jazz and funk, and before minor chords.' },
    change: (line, ctx) => leadIn(line, ctx, (to) => [to + 1]),
  },
  {
    id: 'fifth-of-next',
    family: 'next',
    name: 'From the fifth',
    hint: 'Half a beat before each new chord, its own 5th.',
    needs: NEXT_NEEDS,
    why: { why: 'From the 5th to the root is the strongest step a bass can make. It’s what the bass does in most endings.', when: 'For a solid and simple bass.' },
    change: (line, ctx) => leadIn(line, ctx, (to) => [to - 5 >= REGISTERS.bass.low ? to - 5 : to + 7]),
  },
  {
    id: 'two-steps',
    family: 'next',
    name: 'Walk there',
    hint: 'In the last beat before each new chord, two notes of the scale that lead to its root.',
    needs: NEXT_NEEDS,
    why: { why: 'Steps in one direction tell you where it’s going.', when: 'In disco, soul and house with a real bass line.' },
    change: (line, ctx) =>
      leadIn(line, ctx, (to, _, last, from) => {
        const dir = last.pitch > to ? 1 : -1;
        const scale = scaleAt(from, ctx.key);
        const one = stepIn(scale, to, dir);
        return [stepIn(scale, one, dir), one];
      }),
  },
  {
    id: 'early',
    family: 'next',
    name: 'New roots early',
    hint: 'The root of each new chord comes half a beat before the chord.',
    needs: 'Needs a note where a chord changes, with room before it.',
    why: { why: 'The bass decides where the chord changes. When it goes first, everything else falls forward.', when: 'In salsa, funk and house.', careful: 'The kick stays on the beat. If both have to hit together, leave this.' },
    change: (line, ctx) => {
      const changes = new Set(arrivals(ctx).map((a) => a.at));
      let count = 0;
      const result = line.map((n) => ({ ...n }));
      result.forEach((n, i) => {
        const last = result[i - 1];
        if (!changes.has(n.start) || n.start - EIGHTH < ctx.start || (last && last.start >= n.start - EIGHTH)) return;
        if (last) last.duration = Math.min(last.duration, n.start - EIGHTH - last.start);
        n.start -= EIGHTH;
        n.duration += EIGHTH;
        count++;
      });
      return count ? result : null;
    },
  },
  {
    id: 'fifth',
    family: 'move',
    name: 'Now and then the 5th',
    hint: 'Halfway each chord, the bass plays its 5th.',
    needs: 'Needs a chord of at least 2 beats with notes on its root.',
    why: { why: 'The 5th fits nearly every chord, so it moves without changing anything.', when: 'When the bass stays on one note too long.' },
    change: (line, ctx) => {
      let count = 0;
      let result = line.map((n) => ({ ...n }));
      for (const r of ctx.runs) {
        const from = Math.max(r.start, ctx.start);
        const to = Math.min(r.end, ctx.end);
        if (to - from < 2 * TICKS_PER_BEAT) continue;
        const middle = from + (to - from) / 2;
        const root = bassClass(r.chord);
        const inside = result.filter((n) => n.start >= from && n.start < to);
        const held = inside.find((n) => n.start < middle && n.start + n.duration > middle && mod12(n.pitch) === root);
        const fifth = bassTonePitch(r.chord, 'fifth');
        const later = inside.find((n) => n.start >= middle && mod12(n.pitch) === root);
        if (held) {
          const end = held.start + held.duration;
          held.duration = middle - held.start;
          result = [...result, { ...held, pitch: fifth, start: middle, duration: end - middle }].sort((a, b) => a.start - b.start);
        } else if (later) later.pitch = fifth;
        else continue;
        count++;
      }
      return count ? result : null;
    },
  },
  {
    id: 'octaves',
    family: 'move',
    name: 'Octave jumps',
    hint: 'Every second note goes an octave up, as long as the note stays the same.',
    needs: 'Needs the same note twice in a row.',
    why: { why: 'The same note, so nothing can go wrong, but with a bounce. It’s the bass of disco.', when: 'In disco, house and funk.' },
    change: (line) => {
      let up = false;
      let count = 0;
      const result = line.map((n, i) => {
        up = i > 0 && line[i - 1]!.pitch === n.pitch ? !up : false;
        if (up) count++;
        return up ? { ...n, pitch: n.pitch + 12 } : n;
      });
      return count ? result : null;
    },
  },
  {
    id: 'walk',
    family: 'move',
    name: 'Walking bass',
    hint: 'A note on every beat: the root, notes that fit the chord, and a half step into the next one.',
    needs: 'Needs chords to walk through.',
    why: { why: 'Every beat has a note, so the bass keeps the time. The last note of each chord leads to the next root.', when: 'In swing and later jazz. With swing on, and no loud kick on every beat.', careful: 'It replaces the rhythm of your bass.' },
    change: (line, ctx) => {
      const result: MelodyNote[] = [];
      const velocity = line[0]?.velocity ?? 90;
      ctx.runs.forEach((r, i) => {
        const from = Math.max(r.start, ctx.start);
        const to = Math.min(r.end, ctx.end);
        const count = Math.floor((to - from) / TICKS_PER_BEAT);
        if (count < 1) return;
        const next = ctx.runs[(i + 1) % ctx.runs.length]!;
        const target = bassTonePitch(next.chord, 'root');
        const root = bassTonePitch(r.chord, 'root');
        // Above the note the bass starts on, also when that isn't the root (C/B).
        const above = (pitch: Midi) => root + (mod12(pitch - root) || 12);
        const has = (label: string) => r.chord.quality.degrees.find((d) => d.label === label)?.semitones;
        const colour = above(pitchClassOf(r.chord.root) + (has('b7') ?? has('bb7') ?? has('6') ?? (isMinor(r.chord) ? (has('7') ?? (isDiminished(r.chord) ? 9 : 10)) : 9)));
        const [third, fifth] = (['third', 'fifth'] as const).map((name) => above(bassTonePitch(r.chord, name))) as [Midi, Midi];
        const up = [root, third, fifth, colour, root + 12, colour, fifth, third];
        const down = [root, ...[colour, fifth, third].sort((a, b) => b - a).map((p) => p - 12)];
        // Down to a lower root, if there's room down there.
        const path = target < root && count <= 4 && down[Math.max(1, count - 2)]! >= REGISTERS.bass.low ? down : up;
        const notes = Array.from({ length: count }, (_, k) => path[k % path.length]!);
        if (r.end <= ctx.end && count > 1) {
          const last = notes[count - 2]!;
          const step = last > target ? 1 : -1;
          notes[count - 1] = target + step === last ? target - step : target + step;
        }
        notes.forEach((pitch, k) => result.push({ pitch, start: from + k * TICKS_PER_BEAT, duration: TICKS_PER_BEAT, velocity }));
      });
      return result.length ? result : null;
    },
  },
  {
    id: 'stay',
    family: 'move',
    name: 'Stay on one note',
    hint: 'Your rhythm, all on the home note, whatever the chords do.',
    needs: 'Needs notes that aren’t all the same.',
    why: { why: 'The chords move against something that doesn’t. That’s tension without an extra note. Musicians call it a pedal.', when: 'In techno, for build-ups, and to make a busy progression calm.', careful: 'Over some chords it rubs. That’s the point, up to a point.' },
    change: (line, ctx) => {
      const home = ctx.key ? pitchClassOf(ctx.key.tonic) : ctx.runs[0] && bassClass(ctx.runs[0].chord);
      if (home === undefined || line.every((n) => mod12(n.pitch) === home)) return null;
      const pitch = bassNear(home, line[0]!.pitch);
      return line.map((n) => ({ ...n, pitch }));
    },
  },
  {
    id: 'off-beat',
    family: 'move',
    name: 'After the kick',
    hint: 'Notes on a beat come half a beat later, so the kick has the beat to itself.',
    needs: 'Needs notes on a beat with nothing half a beat after them.',
    why: { why: 'Kick and bass are both low. One after the other, you hear both of them clearly.', when: 'In house and techno with a kick on every beat.' },
    change: (line) => {
      const starts = new Set(line.map((n) => n.start));
      let count = 0;
      const result = line.map((n, i) => {
        if (n.start % TICKS_PER_BEAT !== 0 || starts.has(n.start + EIGHTH)) return n;
        count++;
        const next = line[i + 1]?.start ?? Infinity;
        return { ...n, start: n.start + EIGHTH, duration: Math.max(TICKS_PER_STEP, Math.min(n.duration > EIGHTH ? n.duration - EIGHTH : n.duration, next - n.start - EIGHTH)) };
      });
      return count ? result : null;
    },
  },
  {
    id: 'changes-only',
    family: 'less',
    name: 'Only where the chord changes',
    hint: 'One note per chord, where it comes in. The rest is silence.',
    needs: 'Needs more than one note in a chord.',
    why: { why: 'Every note counts when there are few. And there’s room for the kick.', when: 'When it’s crowded down there, and for the quiet part of a track.' },
    change: (line, ctx) => {
      const run = (tick: Tick) => ctx.runs.findIndex((r) => r.start <= tick && tick < r.end);
      const kept = line.filter((n, i) => i === 0 || run(n.start) !== run(line[i - 1]!.start));
      return kept.length === line.length ? null : kept;
    },
  },
  { ...timing('strong', 'less', 'When the bass is too busy.'), hint: 'Keeps the first note of each beat and drops what’s between.' },
  timing('short', 'less', 'When the bass and the kick run into each other.'),
  timing('long', 'less', 'For slow and deep music.'),
];
