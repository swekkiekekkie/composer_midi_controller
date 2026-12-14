/**
 * Hardgroove and its neighbours (schranz, tribal), from docs/09-genre-research/hardgroove/ (D68).
 *
 * Hardgroove is the base: techno's frame (kick on every beat, open hat between, a ride) with swung
 * percussion layered on top. Tribal techno isn't a lens of its own: its tom grooves sit in hardgroove
 * under "Tribal". Schranz is composed from hardgroove: the same frame, straight and faster, with no
 * jazzy chords. What makes schranz schranz is mostly sound (genres/hardgroove.ts), not notes.
 *
 * No record of these styles has been transcribed step by step. `sourced` here means a lesson's grid
 * or a text that gives the steps exactly; `heard` only where an analysis of a record describes it.
 * Steps count from 0. Swing only moves the odd ones, so kick, open hat and offbeat ride stay put.
 */

import { compose } from './compose';
import { DRUM_ROWS } from './drums';
import { NO_ROLES, type Evidence, type Lens, type NamedRhythm, type Steps } from './types';

interface Extra {
  evidence?: Evidence;
  heard?: string;
}

const rhythm = (family: string) => (id: string, name: string, hint: string, bars: Steps[], extra: Extra = {}): NamedRhythm => ({ id, name, hint, bars, family, evidence: 'sourced', ...extra });
const row = (id: string) => rhythm(DRUM_ROWS.find((r) => r.id === id)!.label);
const stab = rhythm('Stabs');
const held = rhythm('Long chords');
const withKick = rhythm('With the kick');
const rolling = rhythm('Rolling');
const loose = rhythm('Loose');

const FOUR = 'x...x...x...x...';
const OFF = '..x...x...x...x.';
const BACK = '....x.......x...';
const EIGHTHS = 'x.x.x.x.x.x.x.x.';
const SIXTEENTHS = 'xxxxxxxxxxxxxxxx';
const SHAKER = 'XgxgXgxgXgxgXgxg';
const BELLS = 'Jeff Mills, “The Bells”';
const HARDGROOVE_FAMILY = 'Hardgroove';
const TRIBAL = 'Tribal';

// The Truncate lesson's claves (drums.md 3.4). The app has no clave rows: bongos and the rim stand in.
const CLAVE_LOW = ['...x......x.x...', '..x..x...x.x....', '...x......x.x...', '..x..x...x.x....'];
const CLAVE_HIGH = ['.......x.x.....x', '.x.....x......x.', '.......x.x.....x', '.x.....x......x.'];
const CLAVE_3 = ['.............x..', '', '.............x..', '.............x..'];
const TRUNCATE_HAT = '.gX..gXg.gX..gXg';

// Attack's rolling techno (drums.md 4.1), the second kick folded into the kick row.
const ROLLING = {
  kick: ['x..xx...x..xx...'],
  lowTom: ['..x.......x.....'],
  midTom: ['.x...x.x.x...x.x'],
  highTom: ['......x....x..x.'],
};

export const HARDGROOVE: Lens = {
  ...NO_ROLES,
  id: 'hardgroove',
  name: 'Hardgroove',
  group: 'Techno',
  about: 'Techno built like a DJ’s loop: a hard kick on every beat, a loose open hat, and layers of swung percussion on top. Little harmony. The tribal grooves put toms forward. Much of it is in which percussion hits where, so notes get close; the grit of sampled loops they can’t give.',
  texture: { noteCount: 4, rootless: false, low: 53, high: 74 },
  sounds: { chords: 'stab', bass: 'synthBass', lead: 'pluck', drums: 'kit' },
  stabSteps: 2,
  anchors: ['kick', 'openHat'],
  drumRows: ['lowTom', 'midTom', 'highTom', 'lowConga', 'highConga', 'lowBongo', 'highBongo', 'cowbell'],
  feel: {
    text: 'Usually 130 to 140 bpm; the revival goes to 140 and beyond. The shaker and percussion swing, but no source gives a number: 55 to 60% is a guess. Tribal grooves swing less.',
    presets: [
      { name: '90s', tempo: 134, swing: 0.24, grid: 16 },
      { name: 'Revival', tempo: 140, swing: 0.32, grid: 16 },
      { name: 'Tribal', tempo: 132, swing: 0.1, grid: 16 },
    ],
  },
  grooves: [
    {
      id: 'mills-frame',
      name: 'The Mills frame',
      hint: 'A kick on every beat, a loose open hat between, a ride on every 8th. The frame the rest is layered on. Nothing in it swings.',
      evidence: 'derived',
      heard: BELLS,
      family: HARDGROOVE_FAMILY,
      rows: { kick: [FOUR], openHat: [OFF], ride: [EIGHTHS] },
    },
    {
      id: 'swung-shaker',
      name: 'Swung shaker',
      hint: 'Ride with the kick, open hat between, clap on 2 and 4, and a shaker on every 16th, loud and soft in turn. Turn up the swing until the shaker limps.',
      evidence: 'derived',
      family: HARDGROOVE_FAMILY,
      rows: { kick: [FOUR], openHat: [OFF], ride: [FOUR], shaker: [SHAKER], clap: [BACK] },
    },
    {
      id: 'conga-loop',
      name: 'Shaker, congas, tom',
      hint: 'The swung shaker with a conga figure of two beats that answers itself, and one tom in the second bar. The congas are a stand-in: the lesson’s own are only in a picture.',
      evidence: 'mine',
      family: HARDGROOVE_FAMILY,
      rows: { kick: [FOUR], openHat: [OFF], ride: [FOUR], shaker: [SHAKER], clap: [BACK], highConga: ['..xx..x...xx..x.'], lowConga: ['.......x.......x'], lowTom: ['', '..............x.'] },
    },
    {
      id: 'gallop',
      name: 'Gallop',
      hint: 'Three quick toms from every beat, then a breath, under 16th hats and congas that run out at the end of the bar. 90s UK techno, barely swung.',
      evidence: 'sourced',
      family: HARDGROOVE_FAMILY,
      rows: { kick: [FOUR], clap: [BACK], closedHat: [SIXTEENTHS], openHat: [OFF], shaker: [EIGHTHS], midTom: ['xxx.xxx.xxx.xxx.'], lowConga: ['x...x...x.......'], highConga: ['..x...x...x.x.x.'] },
    },
    {
      id: 'woodblocks',
      name: 'Talking woodblocks',
      hint: 'No clap: two drums talk to each other between the kicks over four bars, over a limping hat. Woodblocks in the lesson; bongos and the rim stand in. Wants swing.',
      evidence: 'derived',
      family: HARDGROOVE_FAMILY,
      rows: { kick: [FOUR], closedHat: [TRUNCATE_HAT], lowBongo: CLAVE_LOW, highBongo: CLAVE_HIGH, rim: CLAVE_3 },
    },
    {
      id: 'rolling-toms',
      name: 'Rolling toms',
      hint: 'Three toms and a second kick fill every 16th the kick leaves open, so the low end never stops. Claps around the beats, busier in bar 2.',
      evidence: 'sourced',
      family: TRIBAL,
      rows: { ...ROLLING, clap: ['.x....g.x....xx.', '.x....g.x...gxx.'], openHat: [OFF], closedHat: [SIXTEENTHS] },
    },
    {
      id: 'tom-bed',
      name: 'Tom on every 16th',
      hint: 'A soft tom roll under the basics, loud on every offbeat, leaving beats 2 and 4 to the clap.',
      evidence: 'derived',
      family: TRIBAL,
      rows: { kick: [FOUR], clap: [BACK], openHat: [OFF], midTom: ['ggXg.gXgggXg.gXg'] },
    },
  ],
  rows: {
    shaker: [
      row('shaker')('shaker-swung', 'Swung 16ths', 'Loud and soft in turn. With swing on, it limps: that’s the hardgroove bounce.', [SHAKER], { evidence: 'derived' }),
      row('shaker')('shaker-eighths', 'On the 8ths', 'Steady, with every kick and between.', [EIGHTHS]),
    ],
    ride: [
      row('ride')('ride-eighths', 'Every 8th', 'A ringing ride on every 8th, as on The Bells.', [EIGHTHS], { evidence: 'derived', heard: BELLS }),
      row('ride')('ride-quarters', 'With the kick', 'On every beat, as the hardgroove lesson has it.', [FOUR]),
      row('ride')('ride-offbeats', 'Between, quieter', 'A quiet copy of the open hat.', ['..g...g...g...g.']),
    ],
    openHat: [row('openHat')('open-offbeats', 'Between the beats', 'Loose and open, ringing into the next kick.', [OFF])],
    closedHat: [
      row('closedHat')('closed-sixteenths', 'Every 16th', 'An even stream under everything.', [SIXTEENTHS]),
      row('closedHat')('closed-limp', 'Limping', 'Never on the beat, loud halfway between. Wants swing.', [TRUNCATE_HAT]),
    ],
    clap: [
      row('clap')('clap-backbeat', 'On 2 and 4', 'The backbeat, as inside the lesson’s percussion loop.', [BACK]),
      row('clap')('clap-two', 'Only on 2', 'One clap a bar, so the bar leans forward.', ['....x...........']),
    ],
    highConga: [
      row('highConga')('conga-gallop', 'Gallop', 'On the offbeats, then three in a row at the end of the bar.', ['..x...x...x.x.x.']),
      row('highConga')('conga-two-beat', 'Two-beat figure', 'A short figure that repeats every two beats. A stand-in for the lesson’s.', ['..xx..x...xx..x.'], { evidence: 'mine' }),
    ],
    lowConga: [
      row('lowConga')('low-conga-gallop', 'With the first three kicks', 'Low and steady, then silent for the last beat.', ['x...x...x.......']),
      row('lowConga')('low-conga-cut', 'Answer at the end', 'One low hit at the end of every two beats.', ['.......x.......x'], { evidence: 'mine' }),
    ],
    highBongo: [
      row('highBongo')('bongo-high-talk', 'Talking, high', 'The higher voice of the woodblock conversation, four bars long.', CLAVE_HIGH, { evidence: 'derived' }),
      row('highBongo')('bongo-offbeat', 'On the offbeats', 'The highest drum between the beats, as a bongo lesson starts.', [OFF], { evidence: 'derived' }),
    ],
    lowBongo: [row('lowBongo')('bongo-low-talk', 'Talking, low', 'The lower voice of the woodblock conversation, four bars long.', CLAVE_LOW, { evidence: 'derived' })],
    midTom: [
      row('midTom')('tom-gallop', 'Gallop', 'Three quick toms from every beat, then a breath.', ['xxx.xxx.xxx.xxx.']),
      row('midTom')('tom-rolling', 'Rolling', 'In the gaps between the kicks, never on a beat.', ROLLING.midTom),
      row('midTom')('tom-every-16th', 'Every 16th, soft', 'A soft roll, loud on the offbeats, leaving 2 and 4 free.', ['ggXg.gXgggXg.gXg'], { evidence: 'derived' }),
    ],
    lowTom: [
      row('lowTom')('low-tom-every-other', 'Once, in bar 2', 'One tom in every second bar, as the hardgroove lesson adds.', ['', '..............x.'], { evidence: 'derived' }),
      row('lowTom')('low-tom-before', 'Before 3 and before 1', 'Two low toms leaning into the next beat.', ['......x.......x.']),
      row('lowTom')('low-tom-rolling', 'Rolling', 'Halfway between the first two beats, and again after beat 3.', ROLLING.lowTom),
    ],
    highTom: [row('highTom')('high-tom-rolling', 'Rolling', 'Three high toms late in each half of the bar.', ROLLING.highTom)],
    cowbell: [row('cowbell')('cowbell-once', 'Once in two bars', 'A single accent near the end of bar 2. Where a cowbell goes, no source says.', ['', '..........x.....'], { evidence: 'mine' })],
  },
  fills: [
    { id: 'tom-end', name: 'One tom', hint: 'A single low tom half a beat before the bar line.', evidence: 'derived', steps: 2, rows: { lowTom: 'x.' } },
    { id: 'kick-repeat', name: 'Kick repeat', hint: 'An extra kick half a beat before the bar line. The lesson does it at the end of every 8 bars.', evidence: 'derived', steps: 2, rows: { kick: 'x.' } },
    { id: 'kick-gone', name: 'Kick drops out', hint: 'No kick on the last beat. The Bells drops whole parts out instead of playing fills.', evidence: 'derived', heard: BELLS, steps: 4, rows: { kick: '....' } },
    { id: 'tom-run-short', name: 'Short tom run', hint: 'Three toms into the next bar.', evidence: 'sourced', steps: 3, rows: { midTom: 'xxx' } },
    { id: 'tom-run-long', name: 'Long tom run', hint: 'Five toms into the next bar. Better at the end of four bars than every time.', evidence: 'sourced', steps: 5, rows: { midTom: 'xxxxx' } },
  ],
  chords: [
    stab('offbeat-stab', 'Offbeat', 'Short stabs between the kicks, like the off-beat riffs of Mills’s loops.', ['..x-..x-..x-..x-'], { evidence: 'derived' }),
    stab('one-stab', 'One a bar', 'A single stab just after beat 1. Often that’s all the harmony there is.', ['..x-............'], { evidence: 'derived' }),
    stab('two-stabs', 'Two a bar', 'Two stabs, both off the beat, leaving room for the percussion.', ['..x-......x-....'], { evidence: 'derived' }),
    held('held-keys', 'Held, jazzy', 'One long chord a bar, for a 9th on electric piano or a pad.', ['x---------------'], { evidence: 'derived' }),
  ],
  bass: [
    withKick('offbeat-bass', 'Offbeat', 'The root between the kicks, so kick and bass take turns.', ['..R-..R-..R-..R-'], { evidence: 'derived' }),
    withKick('offbeat-fifth', 'Root and 5th', 'Between the kicks, with the 5th once a bar. One or two notes is enough.', ['..R-..5-..R-..R-'], { evidence: 'derived' }),
    rolling('rolling-bass', 'Rolling', 'Silent on the beat, then the three 16ths after it, all bar long.', ['.RRR.RRR.RRR.RRR'], { evidence: 'derived' }),
    loose('rubbery', 'Rubbery', 'Short notes around the kick with an octave jump: the bouncy kind.', ['..R..R.O..R..5.R'], { evidence: 'mine' }),
  ],
  vamps: [
    { id: 'one-chord', name: 'One minor chord', hint: 'Stays on one chord: the percussion does the moving.', evidence: 'derived', mode: 'minor', chords: [['1', 'min', 16]] },
    { id: 'one-ninth', name: 'One minor 9th', hint: 'One jazzy chord for the whole loop, on electric piano or a pad.', evidence: 'derived', mode: 'minor', chords: [['1', 'm9', 16]] },
    { id: 'ninths-moved', name: 'Minor 9th, moved', hint: 'The same minor 9th shape, two bars at home and two a fourth higher.', evidence: 'mine', mode: 'minor', parallel: true, chords: [['1', 'm9', 8], ['4', 'm9', 8]] },
  ],
};

// ——— Schranz ———

export const SCHRANZ: Lens = compose({
  id: 'schranz',
  name: 'Schranz',
  base: HARDGROOVE,
  about: 'German hard techno from Frankfurt, late 1990s: a distorted kick and a distorted percussion loop, repeated with little change. Usually no chords and no swing. Nearly all of it is sound (overdrive, compression, speed), so the notes here are only a frame; the drive and grit of the sound do the rest.',
  stabSteps: 1,
  drumRows: ['lowTom', 'midTom', 'highTom', 'lowConga', 'highConga'],
  feel: {
    text: 'About 140 to 145 bpm in the late 90s; 150 and faster in the 2000s and in the revival since 2023. Play it straight: no source mentions swing.',
    presets: [
      { name: 'Frankfurt, 1999', tempo: 142, swing: 0, grid: 16 },
      { name: 'Harder', tempo: 150, swing: 0, grid: 16 },
      { name: 'Revival', tempo: 155, swing: 0, grid: 16 },
    ],
  },
  leaveOut: ['swung-shaker', 'conga-loop', 'woodblocks', 'shaker-swung', 'closed-limp', 'conga-two-beat', 'low-conga-cut', 'bongo-high-talk', 'bongo-low-talk', 'bongo-offbeat', 'cowbell-once', 'held-keys', 'rubbery', 'one-ninth', 'ninths-moved'],
  own: {
    grooves: [
      {
        id: 'schranz-frame',
        name: 'The frame',
        hint: 'Kick on every beat, open hat and ride between, clap on 2 and 4. Only a frame: what makes it schranz is the distorted sound.',
        evidence: 'derived',
        family: 'Schranz',
        rows: { kick: [FOUR], openHat: [OFF], ride: [OFF], clap: [BACK] },
      },
      {
        id: 'one-beat',
        name: 'One beat, four times',
        hint: 'Every beat the same: a kick, then three 16ths of hats. Built as one beat and repeated, as a producers’ forum describes it.',
        evidence: 'derived',
        family: 'Schranz',
        rows: { kick: [FOUR], openHat: [OFF], closedHat: ['.x.x.x.x.x.x.x.x'] },
      },
      {
        id: 'schranz-toms',
        name: 'With rolling toms',
        hint: 'The frame with toms in every gap between the kicks: the tribal side that kept schranz danceable.',
        evidence: 'derived',
        family: 'Schranz',
        rows: { kick: [FOUR], openHat: [OFF], clap: [BACK], lowTom: ROLLING.lowTom, midTom: ROLLING.midTom, highTom: ROLLING.highTom },
      },
    ],
    rows: { ride: [row('ride')('ride-offbeat-loud', 'Between, loud', 'A distorted ride on every offbeat, as loud as the hat.', [OFF], { evidence: 'derived' })] },
    chords: [stab('crushed-hit', 'One crushed hit', 'If there’s a chord at all: one short hit on the first beat of every second bar.', ['x...............', ''], { evidence: 'mine' })],
    bass: [
      withKick('offbeat-bass', 'Kick tail', 'A short low note between the kicks, for the rumbling tail each kick has. Often the only bass there is.', ['..R-..R-..R-..R-'], { evidence: 'derived' }),
      withKick('late-beat', 'Every beat, late', 'One note per beat, just after the kick. On the forum it’s only slightly late; a 16th is as close as the grid gets.', ['.R-..R-..R-..R-.'], { evidence: 'derived' }),
    ],
  },
});

export const HARDGROOVE_LENSES: Lens[] = [HARDGROOVE, SCHRANZ];
