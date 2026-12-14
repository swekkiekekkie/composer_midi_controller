/**
 * Every lens that isn't house or breaks. They still have the first patterns from M3, which are common
 * practice as far as I know. Their research is done (docs/09) but not turned into lenses yet, hence
 * "mine" throughout. House came first because it's the genre to go deep on (D41).
 */

import { DRUM_ROWS } from './drums';
import { NO_ROLES, type Lens, type NamedGroove, type NamedRhythm, type Steps, type Texture, type Vamp } from './types';

export const DEFAULT_TEXTURE: Texture = { noteCount: 4, rootless: false, low: 52, high: 76 };

const chords = (id: string, name: string, hint: string, ...bars: Steps[]): NamedRhythm => ({ id, name, hint, bars, family: 'Rhythms', evidence: 'mine' });
const bass = (id: string, name: string, hint: string, ...bars: Steps[]): NamedRhythm => ({ id, name, hint, bars, family: 'Bass lines', evidence: 'mine' });
const rowLabel = new Map(DRUM_ROWS.map((r) => [r.id, r.label]));
const row = (id: string, ...options: [id: string, name: string, hint: string, bar: Steps][]): [string, NamedRhythm[]] => [
  id,
  options.map(([option, name, hint, bar]) => ({ id: option, name, hint, bars: [bar], family: rowLabel.get(id)!, evidence: 'mine' })),
];
const groove = (id: string, name: string, hint: string, rows: Record<string, Steps>): NamedGroove => ({
  id,
  name,
  hint,
  evidence: 'mine',
  rows: Object.fromEntries(Object.entries(rows).map(([r, bar]) => [r, [bar]])),
});

export const NO_LENS: Lens = {
  ...NO_ROLES,
  id: 'none',
  name: 'No genre',
  group: '',
  about: 'Plain rhythms that belong to no genre in particular.',
  texture: DEFAULT_TEXTURE,
  sounds: { chords: 'epiano', bass: 'synthBass', lead: 'pluck', drums: 'kit' },
  anchors: ['snare'],
  stabSteps: 4,
  feel: null,
  grooves: [
    groove('plain', 'Plain beat', 'Kick on every beat, snare on 2 and 4, 8th hats.', { kick: 'x...x...x...x...', snare: '....x.......x...', closedHat: 'x.x.x.x.x.x.x.x.' }),
    groove('plain-half', 'Plain beat, open kick', 'Kick on 1 and around 3, snare on 2 and 4, 8th hats.', { kick: 'x.....x.x.......', snare: '....x.......x...', closedHat: 'x.x.x.x.x.x.x.x.' }),
  ],
  rows: Object.fromEntries([
    row('closedHat', ['8ths', 'Every 8th', 'Two hats per beat.', 'x.x.x.x.x.x.x.x.'], ['16ths', 'Every 16th', 'Four hats per beat.', 'xxxxxxxxxxxxxxxx'], ['offbeats', 'Offbeats', 'Between the beats.', '..x...x...x...x.']),
  ]),
  chords: [
    chords('halves', 'Two a bar', 'A long chord on beats 1 and 3.', 'x-------x-------'),
    chords('quarters', 'On every beat', 'Four even chords a bar.', 'x---x---x---x---'),
    chords('threes', 'Threes', 'Every three 16ths, twice, then two.', 'x--x--x-x--x--x-'),
    chords('offbeat', 'Offbeat', 'Between the beats.', '..x-..x-..x-..x-'),
  ],
  bass: [
    bass('quarters', 'On every beat', 'Roots, four a bar.', 'R---R---R---R---'),
    bass('halves', 'Two a bar', 'Root, then the 5th.', 'R-------5-------'),
    bass('threes', 'Threes', 'Every three 16ths, twice, then two.', 'R--R--R-R--R--R-'),
  ],
  vamps: [
    { id: 'minor-loop', name: 'Four chords, minor', hint: 'A common minor loop.', evidence: 'mine', mode: 'minor', chords: [['1', 'min', 4], ['b6', 'maj', 4], ['b3', 'maj', 4], ['b7', 'maj', 4]] },
    { id: 'major-loop', name: 'Four chords, major', hint: 'A common major loop.', evidence: 'mine', mode: 'major', chords: [['1', 'maj', 4], ['5', 'maj', 4], ['6', 'min', 4], ['4', 'maj', 4]] },
  ],
};

export const TECHNO: Lens = {
  ...NO_ROLES,
  id: 'techno',
  name: 'Techno',
  group: 'Other genres',
  about: 'A first version: its patterns don’t come from the research yet.',
  texture: { noteCount: 3, rootless: false, low: 53, high: 72 },
  sounds: { chords: 'stab', bass: 'synthBass', lead: 'pluck', drums: 'kit' },
  anchors: ['kick'],
  stabSteps: 2,
  feel: null,
  grooves: [
    groove('driving', 'Driving', 'A hard kick on every beat, hats between, and a rim that leans against them.', { kick: 'X...X...X...X...', closedHat: '..x...x...x...x.', rim: '...x.....x....x.' }),
    groove('busy', 'Busy hats', 'The same kick, with rolling hats and a clap on 2 and 4.', { kick: 'X...X...X...X...', closedHat: 'x.xxx.xxx.xxx.xx', rim: '..x..x..x..x..x.', clap: '....x.......x...' }),
  ],
  rows: Object.fromEntries([
    row('closedHat', ['offbeats', 'Offbeats', 'Between the beats.', '..x...x...x...x.'], ['rolling', 'Rolling', 'Three of every four 16ths.', 'x.xxx.xxx.xxx.xx'], ['pairs', 'Pairs', 'Two 16ths after each beat.', '..xx..xx..xx..xx'], ['16ths', 'Every 16th', 'Four hats per beat.', 'xxxxxxxxxxxxxxxx']),
    row('rim', ['leaning', 'Leaning', 'A few hits, off the beat.', '...x.....x....x.'], ['threes', 'Threes', 'Every three 16ths, starting late.', '..x..x..x..x..x.'], ['scattered', 'Scattered', 'Spread so it never repeats within the bar.', '.x.....x..x...x.']),
    row('clap', ['backbeat', 'On 2 and 4', 'The usual backbeat.', '....x.......x...'], ['once', 'Only on 4', 'One clap a bar.', '............x...']),
    row('openHat', ['offbeats', 'Offbeats', 'Open hats between the beats.', '..x...x...x...x.']),
  ]),
  chords: [
    chords('offbeat', 'Offbeat', 'Short stabs between the beats.', '..x-..x-..x-..x-'),
    chords('late', 'Just off the beat', 'Four stabs, none on a beat: two a 16th before one, two halfway.', '...x-.x-...x-.x-'),
    chords('threes', 'Threes', 'Every three 16ths, so it slips against the kick.', 'x-.x-.x-.x-.x-..'),
    chords('sparse', 'Sparse', 'A few stabs with room between.', '..x-.....x-...x-'),
  ],
  bass: [
    bass('threes', 'Threes', 'Every three 16ths on the root, twice, then two.', 'R..R..R.R..R..R.'),
    bass('spread', 'Five a bar', 'Five notes spread as evenly as they go.', 'R..R..R..R..R...'),
    bass('offbeat', 'Offbeat', 'Between the kicks.', '..R-..R-..R-..R-'),
    bass('sparse', 'Sparse', 'A few notes off the beat.', '...R..R....R..R.'),
  ],
  vamps: [
    { id: 'one-minor', name: 'One chord', hint: 'Stays on one chord; the sound does the moving.', evidence: 'mine', mode: 'minor', chords: [['1', 'min', 16]] },
    { id: 'shift', name: 'One chord, shifted', hint: 'The same minor shape a semitone up for the last bar.', evidence: 'mine', mode: 'minor', parallel: true, chords: [['1', 'm7', 12], ['b2', 'm7', 4]] },
  ],
};

const II_V_I: Vamp = { id: 'two-five-one', name: 'Two–five–one', hint: 'The most common ending in jazz: away, tension, home.', evidence: 'sourced', mode: 'major', chords: [['2', 'm7', 4], ['5', '7', 4], ['1', 'maj7', 8]] };
const MINOR_II_V_I: Vamp = { id: 'two-five-one-minor', name: 'Two–five–one in minor', hint: 'The same ending, darker.', evidence: 'mine', mode: 'minor', chords: [['2', 'm7b5', 4], ['5', '7b9', 4], ['1', 'm7', 8]] };

const COMPING = {
  charleston: { ...chords('charleston', 'Charleston', 'On beat 1, then one just before beat 3 that rings on.', 'x-----x---------'), evidence: 'sourced' as const },
  reverse: { ...chords('reverse-charleston', 'Reverse Charleston', 'Just after beat 1, then on beat 3.', '..x.....x-------'), evidence: 'sourced' as const },
};

export const JAZZ_OLD: Lens = {
  ...NO_ROLES,
  id: 'jazz-old',
  name: 'Jazz, old',
  group: 'Other genres',
  about: 'A first version: its patterns don’t come from the research yet. Meant for 8th swing.',
  texture: { noteCount: 4, rootless: false, low: 52, high: 74 },
  sounds: { chords: 'epiano', bass: 'synthBass', lead: 'epiano', drums: 'kit' },
  anchors: ['closedHat'],
  stabSteps: 4,
  feel: null,
  grooves: [groove('swing', 'Ride and hi-hat', 'The ride keeps time, the hi-hat closes on 2 and 4. Meant for 8th swing.', { ride: 'x...x.x.x...x.x.', closedHat: '....x.......x...' })],
  rows: Object.fromEntries([
    row('ride', ['swing', 'Ride pattern', 'The usual one: long, short-short.', 'x...x.x.x...x.x.'], ['ride-sparse', 'Ride, one skip', 'One skip a bar.', 'x...x.x.x...x...']),
    row('snare', ['before-3', 'One before 3', 'A single comment.', '......g.........'], ['late', 'Two late', 'Answers at the end of the bar.', '..........g...g.'], ['after', 'After 1 and 3', 'Two quiet ones.', '..g.......g.....']),
    row('kick', ['on-1', 'Only on 1', 'Marks the bar.', 'x...............'], ['drop', 'One late', 'A kick after beat 3.', '..........x.....']),
  ]),
  chords: [
    COMPING.charleston,
    COMPING.reverse,
    chords('late', 'Before 3 and before 1', 'Just before beat 3, then just before the next bar. Red Garland’s favourite.', '......x-......x-'),
    chords('spread', 'One short, one long', 'After beat 1, then a longer one after beat 3.', '..x-......x-----'),
    chords('on-one-three', 'On 1 and 3', 'Two held chords.', 'x---....x---....'),
  ],
  bass: [
    bass('walking', 'Four a bar', 'Walks through the chord: root, 3rd, 5th, 3rd. Passing notes come with the moves.', 'R---3---5---3---'),
    bass('two', 'Two a bar', 'Root, then 5th.', 'R-------5-------'),
    bass('walking-skip', 'Four a bar with a skip', 'Walking, with one extra note at the end.', 'R---3---5---3-5-'),
  ],
  vamps: [
    II_V_I,
    MINOR_II_V_I,
    { id: 'turnaround', name: 'Turnaround', hint: 'Round and back to the start, two beats each.', evidence: 'mine', mode: 'major', chords: [['1', 'maj7', 2], ['6', '7', 2], ['2', 'm7', 2], ['5', '7', 2]] },
  ],
};

export const JAZZ_MODERN: Lens = {
  ...NO_ROLES,
  id: 'jazz-modern',
  name: 'Jazz, modern',
  group: 'Other genres',
  about: 'A first version: its patterns don’t come from the research yet.',
  // Rootless four-note voicings (S2, step 7).
  texture: { noteCount: 4, rootless: true, low: 52, high: 74 },
  sounds: { chords: 'epiano', bass: 'synthBass', lead: 'epiano', drums: 'kit' },
  anchors: ['closedHat'],
  stabSteps: 4,
  feel: null,
  grooves: [groove('swing', 'Ride and hi-hat', 'The ride keeps time, the hi-hat closes on 2 and 4.', { ride: 'x...x.x.x...x.x.', closedHat: '....x.......x...' })],
  rows: Object.fromEntries([
    row('ride', ['swing', 'Ride pattern', 'The usual one: long, short-short.', 'x...x.x.x...x.x.'], ['8ths', 'Every 8th', 'Straight and even.', 'x.x.x.x.x.x.x.x.']),
    row('snare', ['before-3', 'One before 3', 'A single comment.', '......g.........'], ['off', 'Off the beat', 'Two quiet ones, after beats 1 and 3.', '..g.......g.....'], ['three', 'Three', 'A chatty bar.', '..g.....g.....g.']),
    row('kick', ['before-3', 'Just before 3', 'One kick a bar.', '......x.........'], ['drop', 'One late', 'A kick after beat 3.', '..........x.....']),
  ]),
  chords: [
    COMPING.charleston,
    COMPING.reverse,
    chords('off', 'After 1 and 3', 'Two short chords, both off the beat.', '..x-......x-....'),
    chords('late', 'Before 3 and before 1', 'Just before beat 3, then just before the next bar. Red Garland’s favourite.', '......x-......x-'),
    chords('long-short', 'Long, then short', 'On 1, then on 3.', 'x--.....x-......'),
  ],
  bass: [
    bass('walking', 'Four a bar', 'Walks through the chord: root, 3rd, 5th, 7th.', 'R---3---5---7---'),
    bass('open', 'Open', 'Two long notes and a pickup.', 'R-------5-----5-'),
    bass('broken', 'Broken walk', 'Walks, then leaves a hole.', 'R---3---5-----R-'),
  ],
  vamps: [
    {
      id: 'sliding-two-fives',
      name: 'Sliding two–fives',
      hint: 'Three two–fives: the second a semitone lower, the third a whole tone below that. None goes to its major home.',
      evidence: 'derived',
      heard: 'Kerri Chandler, “Rain”',
      mode: 'minor',
      chords: [['1', 'm7', 2], ['4', '13', 2], ['7', 'm7', 2], ['3', '13', 2], ['6', 'm7', 4], ['2', '13sus4', 4]],
    },
    II_V_I,
    MINOR_II_V_I,
  ],
};
