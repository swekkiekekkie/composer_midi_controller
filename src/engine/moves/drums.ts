/** Moves on a beat you already have. They only touch the rows you selected, if you selected some. */

import { ACCENT_VELOCITY, GHOST_VELOCITY, hitLevel, NORMAL_VELOCITY } from '../lenses/drums';
import { STEPS_PER_BAR } from '../model/time';
import type { Why } from './why';

/** A hit in whole steps of the pattern. `off` is how far it was moved by hand, in ticks. */
export interface DrumHit {
  row: string;
  step: number;
  off: number;
  velocity: number;
}

export interface DrumMove {
  id: string;
  family: 'feel' | 'less' | 'place';
  name: string;
  hint: string;
  needs: string;
  why: Why;
  /** Only with one row selected. */
  oneRow?: true;
  /** `steps` are the selected steps, in order. `rows` are the selected rows, or all of them. */
  change: (hits: DrumHit[], steps: number[], rows: Set<string>) => DrumHit[] | null;
}

const BACKBEAT = ['snare', 'clap', 'rim'];
const HATS = ['closedHat', 'shaker', 'ride', 'tambourine'];
const inBar = (step: number) => step % STEPS_PER_BAR;
const taken = (hits: DrumHit[], row: string, step: number) => hits.some((h) => h.row === row && h.step === step);

/** Quiet hits of `row` on some steps of the bar, where no hit of that row is in the way. */
function add(hits: DrumHit[], steps: number[], row: string, where: number[], velocity: number): DrumHit[] | null {
  const fresh = steps.filter((s) => where.includes(inBar(s)) && !taken(hits, row, s)).map((step) => ({ row, step, off: 0, velocity }));
  return fresh.length ? [...hits, ...fresh] : null;
}
const busiestHat = (hits: DrumHit[], rows: Set<string>) => {
  const count = (r: string) => hits.filter((h) => h.row === r).length;
  const row = HATS.filter((r) => rows.has(r)).sort((a, b) => count(b) - count(a))[0];
  return row && count(row) ? row : undefined;
};
const without = (hits: DrumHit[], gone: (h: DrumHit) => boolean) => {
  const left = hits.filter((h) => !gone(h));
  return left.length === hits.length ? null : left;
};

export const DRUM_MOVES: DrumMove[] = [
  // ——— The same beat, played differently ———
  {
    id: 'ghosts', // R5
    family: 'feel',
    name: 'Soft snares in between',
    hint: 'Very quiet snares around beat 3 and before the next bar.',
    needs: 'Needs room around beat 3 or at the end of a bar.',
    why: { why: 'You hardly hear them as hits. They fill the space between the loud ones, so the beat starts to roll. Drummers call them ghost notes.', when: 'In breaks and funk. In house with a light hand.', careful: 'They have to stay quiet. Loud, they’re just more snares.' },
    change: (hits, steps, rows) => (rows.has('snare') ? add(hits, steps, 'snare', [7, 9, 15], GHOST_VELOCITY) : null),
  },
  {
    id: 'ghosts-few',
    family: 'feel',
    name: 'One soft snare',
    hint: 'One very quiet snare, right before the next bar.',
    needs: 'Needs room at the end of a bar.',
    why: { why: 'One quiet hit before the one leads you into the next bar.', when: 'When three are too many.' },
    change: (hits, steps, rows) => (rows.has('snare') ? add(hits, steps, 'snare', [15], GHOST_VELOCITY) : null),
  },
  {
    id: 'loud-off',
    family: 'feel',
    name: 'Hats loud between the beats',
    hint: 'The hats halfway each beat are loud, the others softer.',
    needs: 'Needs closed hats halfway the beats, and some in other places.',
    why: { why: 'The kick has the beat and the hats have what’s between, so it goes up and down like dancing.', when: 'In house and disco.' },
    change: (hits, _, rows) => hatLevels(hits, rows, (s) => s % 4 === 2),
  },
  {
    id: 'loud-on',
    family: 'feel',
    name: 'Hats loud on the beat',
    hint: 'The hats on each beat are loud, the others softer.',
    needs: 'Needs closed hats on the beats, and some in other places.',
    why: { why: 'Loud and soft hits make a row of equal ones sound like somebody’s playing them. Loud on the beat is steady, like rock and funk.', when: 'When the kick doesn’t play every beat, as in breaks.' },
    change: (hits, _, rows) => hatLevels(hits, rows, (s) => s % 4 === 0),
  },
  {
    id: 'more-hats',
    family: 'feel',
    name: 'Softer hats in the gaps',
    hint: 'The hats play every 16th. The new ones are quiet.',
    needs: 'Needs closed hats that leave some 16ths open.',
    why: { why: 'The quiet ones add speed and not volume.', when: 'For the second half of a track, when it has to lift.' },
    change: (hits, steps, rows) => {
      const row = busiestHat(hits, rows);
      if (!row) return null;
      const free = steps.filter((s) => !taken(hits, row, s) && !taken(hits, 'openHat', s));
      return free.length ? [...hits, ...free.map((step) => ({ row, step, off: 0, velocity: GHOST_VELOCITY }))] : null;
    },
  },
  {
    id: 'half-time',
    family: 'feel',
    name: 'Half as fast',
    hint: 'The loud snare or clap goes to beat 3, and the kick leaves that beat. The rest stays.',
    needs: 'Needs a snare or clap on beat 2 and 4.',
    why: { why: 'The snare tells you how fast the music is. Half as many, and the same tempo feels half as fast.', when: 'For a heavy or a quiet part.', careful: 'In house it takes away the dancing. That can be just right for eight bars.' },
    change: (hits, steps, rows) => {
      const usable = BACKBEAT.filter((r) => rows.has(r) && hits.some((h) => h.row === r && [4, 12].includes(inBar(h.step))));
      if (usable.length === 0) return null;
      const left = hits.filter((h) => !(usable.includes(h.row) && [4, 12].includes(inBar(h.step))) && !(h.row === 'kick' && rows.has('kick') && inBar(h.step) === 8));
      return [...left, ...usable.flatMap((row) => steps.filter((s) => inBar(s) === 8 && !taken(left, row, s)).map((step) => ({ row, step, off: 0, velocity: NORMAL_VELOCITY })))];
    },
  },

  // ——— Take something away ———
  {
    id: 'no-kick',
    family: 'less',
    name: 'Without the kick',
    hint: 'Everything but the kick.',
    needs: 'Needs a kick.',
    why: { why: 'You only notice how much the kick does when it’s gone. And when it comes back, everybody does.', when: 'For a break. Keep it on a clone and let a scene switch between them.' },
    change: (hits, _, rows) => (rows.has('kick') ? without(hits, (h) => h.row === 'kick') : null),
  },
  {
    id: 'no-kick-end',
    family: 'less',
    name: 'No kick in the last beat',
    hint: 'The kick leaves the last beat of what you selected open.',
    needs: 'Needs a kick in the last beat.',
    why: { why: 'A short hole right before the start makes the start hit harder.', when: 'Every four or eight bars. In house and techno it’s often all the fill there is.' },
    change: (hits, steps, rows) => (rows.has('kick') ? without(hits, (h) => h.row === 'kick' && h.step > steps.at(-1)! - 4) : null),
  },
  {
    id: 'stop',
    family: 'less',
    name: 'Stop before the start',
    hint: 'Silence in the last beat.',
    needs: 'Needs hits in the last beat.',
    why: { why: 'Everyone stops, so everyone waits.', when: 'Right before something new comes in.', careful: 'In a loop you hear it every time. Put it on a clone.' },
    change: (hits, steps) => without(hits, (h) => h.step > steps.at(-1)! - 4),
  },
  {
    id: 'only-kick',
    family: 'less',
    name: 'Only the kick',
    hint: 'The kick and nothing else.',
    needs: 'Needs a kick and something else.',
    why: { why: 'It’s the simplest version of your beat. Everything you add after it is an event.', when: 'For an intro, or to start over with the same kick.' },
    change: (hits) => (hits.some((h) => h.row === 'kick') ? without(hits, (h) => h.row !== 'kick') : null),
  },
  {
    id: 'no-hats',
    family: 'less',
    name: 'Without hats',
    hint: 'Takes out the hats, shaker, ride and tambourine.',
    needs: 'Needs hats.',
    why: { why: 'The hats carry the speed. Without them it’s darker and calmer.', when: 'For an intro, or to let the chords be heard.' },
    change: (hits) => without(hits, (h) => h.row === 'openHat' || HATS.includes(h.row)),
  },
  {
    id: 'fewer-hats',
    family: 'less',
    name: 'Fewer hats',
    hint: 'Only the hats on and halfway each beat.',
    needs: 'Needs hats between those places.',
    why: { why: 'Less to listen to, so the rest becomes clearer.', when: 'When it sounds nervous.' },
    change: (hits) => without(hits, (h) => HATS.includes(h.row) && h.step % 2 === 1),
  },
  {
    id: 'main-only',
    family: 'less',
    name: 'Without the soft hits',
    hint: 'Takes out everything that’s played very softly.',
    needs: 'Needs soft hits.',
    why: { why: 'What’s left is the skeleton of the beat: what you’d clap along.', when: 'When it’s messy, or for a machine-like sound.' },
    change: (hits) => without(hits, (h) => hitLevel(h.velocity) === 'ghost'),
  },

  // ——— Somewhere else (one row) ———
  ...[
    [1, 'A 16th later'],
    [-1, 'A 16th earlier'],
    [2, 'An 8th later'],
    [-2, 'An 8th earlier'],
  ].map(
    ([by, name]): DrumMove => ({
      id: `shift:${by}`,
      family: 'place',
      name: name as string,
      hint: 'This row moves as a whole. What falls off one end comes back at the other.',
      needs: 'Select one row for this, by clicking its name.',
      oneRow: true,
      why: { why: 'The same rhythm somewhere else against the kick is another rhythm. It’s one of the quickest ways to find something you wouldn’t think of.', when: 'On hats, rims and percussion.', careful: 'On the kick or the clap you may lose where the beat is. Sometimes that’s interesting.' },
      change: (hits, steps) => {
        const at = new Map(steps.map((s, i) => [s, i]));
        return hits.length ? hits.map((h) => ({ ...h, step: steps[(at.get(h.step)! + (by as number) + steps.length) % steps.length]! })) : null;
      },
    }),
  ),
  {
    id: 'reverse',
    family: 'place',
    name: 'Backwards',
    hint: 'This row from back to front. The first beat stays the first beat.',
    needs: 'Select one row for this, by clicking its name.',
    oneRow: true,
    why: { why: 'The same distances in the other order. It belongs to the first one without being a copy.', when: 'For the second bar of two.' },
    change: (hits, steps) => {
      const at = new Map(steps.map((s, i) => [s, i]));
      return hits.length ? hits.map((h) => ({ ...h, step: steps[(steps.length - at.get(h.step)!) % steps.length]! })) : null;
    },
  },
];

function hatLevels(hits: DrumHit[], rows: Set<string>, loud: (step: number) => boolean): DrumHit[] | null {
  const row = busiestHat(hits, rows);
  if (!row) return null;
  const own = hits.filter((h) => h.row === row);
  if (!own.some((h) => loud(h.step)) || own.every((h) => loud(h.step))) return null;
  return hits.map((h) => (h.row === row ? { ...h, velocity: loud(h.step) ? ACCENT_VELOCITY : h.step % 2 === 1 ? GHOST_VELOCITY : NORMAL_VELOCITY } : h));
}

