/**
 * The house family (D41). Sources, and how sure each thing is, are in docs/09.
 *
 * House itself is the base. Each subgenre below states only what's its own and what it takes from
 * where; compose.ts does the rest. Where a pattern was transcribed from a record, `heard` names
 * it, so you can check by ear whether it's right.
 *
 * Grids are 16ths; swing isn't in them. Kick, clap and offbeat hat all sit on steps swing never
 * moves, so a groove only swings through its quieter hits in between.
 */

import { compose } from './compose';
import { DRUM_ROWS } from './drums';
import { JAZZ_MODERN, JAZZ_OLD } from './others';
import type { Evidence, Lens, NamedRhythm, Steps } from './types';

interface Extra {
  evidence?: Evidence;
  heard?: string;
}

const rhythm = (family: string) => (id: string, name: string, hint: string, bars: Steps[], extra: Extra = {}): NamedRhythm => ({ id, name, hint, bars, family, evidence: 'sourced', ...extra });
const stab = rhythm('Stabs');
const piano = rhythm('Piano riffs');
const held = rhythm('Long chords');
const between = rhythm('Between the kicks');
const around = rhythm('Around the kick');
const onBeat = rhythm('On the beat');
const row = (id: string) => rhythm(DRUM_ROWS.find((r) => r.id === id)!.label);

const FOUR = 'x...x...x...x...';
const BACK = '....x.......x...';
const OFF = '..x...x...x...x.';

// ——— House: the base ———

export const HOUSE: Lens = {
  id: 'house',
  name: 'House',
  group: 'House',
  about: 'The common ground: a kick on every beat, a clap on 2 and 4, an open hat between the beats. The groove is in the quieter hits around those.',
  texture: { noteCount: 3, rootless: false, low: 55, high: 76 },
  sounds: { chords: 'stab', bass: 'synthBass', lead: 'pluck', drums: 'kit' },
  stabSteps: 2,
  anchors: ['kick', 'clap', 'openHat'],
  feel: {
    text: 'House is usually 115 to 130 bpm. Early Chicago house is nearly straight; later styles swing their 16ths.',
    presets: [
      { name: 'Chicago', tempo: 122, swing: 0.1, grid: 16 },
      { name: 'Looser', tempo: 124, swing: 0.3, grid: 16 },
    ],
  },
  grooves: [
    { id: 'core', name: 'The basics', hint: 'Kick on every beat, clap on 2 and 4, open hat between. Nothing in it swings yet.', evidence: 'sourced', rows: { kick: [FOUR], clap: [BACK], openHat: [OFF] } },
    {
      id: 'skipping-hat',
      name: 'Skipping hat',
      hint: 'The basics with 8th hats, one extra before beat 3, and a quiet snare leading into the next bar.',
      evidence: 'sourced',
      rows: { kick: [FOUR], clap: [BACK], closedHat: ['x.x.x.xxx.x.x.x.'], openHat: [OFF], snare: ['...............g'] },
    },
    {
      id: 'chicago',
      name: 'Chicago, 80s',
      hint: 'Every 16th on the hat and a rim that cuts across the kick. Meant to be nearly straight.',
      evidence: 'sourced',
      rows: {
        kick: ['x...x...x...x.x.', 'x...x..gx...x.x.'],
        snare: [BACK],
        clap: ['....x.......x..x'],
        closedHat: ['XxXxxxXxxxXxxxXx', 'xxXxxxXxxXxxxxXx'],
        openHat: [OFF],
        rim: ['.x.....x..x..x..', 'xx.....x..x..x..'],
      },
    },
    {
      id: 'chicago-new',
      name: 'Chicago, newer',
      hint: 'The open hat moves off its usual place once a bar, and the second bar ends with an extra kick.',
      evidence: 'sourced',
      rows: {
        kick: [FOUR, 'x...x...x...x.x.'],
        clap: ['....x.......x.x.'],
        closedHat: ['xg.xxgx.xg.xxg.x'],
        openHat: ['..x....x..x...x.'],
        tambourine: [OFF],
        rim: ['.x.x.....x.x....'],
      },
    },
    {
      id: 'nineties',
      name: '90s house',
      hint: 'Quiet hats and snares between the main hits, busier in the second bar. This one wants swing.',
      evidence: 'derived',
      rows: { kick: [FOUR], clap: [BACK], snare: ['....x....g..x...', '....x..g.g..x..g'], openHat: [OFF], closedHat: ['.g.....g.g.....g'] },
    },
  ],
  rows: {
    closedHat: [
      row('closedHat')('sixteenths', 'Every 16th', 'Steady, a little louder between the beats.', ['xxXxxxXxxxXxxxXx']),
      row('closedHat')('skipping', 'Skipping', '8ths with one extra before beat 3.', ['x.x.x.xxx.x.x.x.']),
      row('closedHat')('two-quiet', 'Two a bar', 'One just before beats 3 and 1. Very little, and it swings.', ['.......x.......x']),
      row('closedHat')('between', 'Quiet, in between', 'Four quiet hats where the swing is.', ['.g.....g.g.....g']),
    ],
    openHat: [row('openHat')('offbeats', 'Between the beats', 'The sound most people know house by.', [OFF]), row('openHat')('moved', 'One moved', 'The second hat comes a 16th late.', ['..x....x..x...x.'])],
    rim: [
      row('rim')('crossing', 'Across the kick', 'Three of the four hits are three 16ths apart, so it pulls against the beat.', ['.x.....x..x..x..']),
      row('rim')('pairs', 'Two pairs', 'All in the gaps, none on a beat.', ['.x.x.....x.x....']),
      row('rim')('quiet', 'Two quiet ones', 'Just enough to move it along.', ['.....g.....g....']),
    ],
    snare: [row('snare')('pickup', 'Leading in', 'One quiet hit just before the next bar.', ['....x.......x..g'], { evidence: 'derived' }), row('snare')('ghosts', 'Quiet extras', 'On 2 and 4, with quiet ones around them.', ['....x..g.g..x...'], { evidence: 'derived' })],
    shaker: [row('shaker')('sixteenths', 'Every 16th', 'Loud and soft in turn. The difference is what makes it move.', ['XgxgXgxgXgxgXgxg']), row('shaker')('two', 'Two a bar', 'Barely there.', ['...x.......x....'])],
    tambourine: [row('tambourine')('offbeats', 'Between the beats', 'Adds shine to the open hat.', [OFF]), row('tambourine')('backbeat', 'With the clap', 'On 2 and 4, as in church music.', [BACK], { evidence: 'mine' })],
    ride: [row('ride')('offbeats', 'Between the beats', 'Lifts a later section without changing the beat.', [OFF])],
    kick: [row('kick')('extra-end', 'One more at the end', 'An extra kick half a beat before the next bar.', ['x...x...x...x.x.'])],
  },
  fills: [
    { id: 'snare-in', name: 'One quiet snare', hint: 'A single quiet snare just before the bar line.', evidence: 'sourced', steps: 1, rows: { snare: 'g' } },
    { id: 'kick-in', name: 'One more kick', hint: 'An extra kick half a beat before the bar line.', evidence: 'sourced', steps: 2, rows: { kick: 'x.' } },
    { id: 'kick-out', name: 'Kick drops out', hint: 'No kick on the last beat, so the next one lands harder.', evidence: 'sourced', steps: 4, rows: { kick: '....' } },
    { id: 'split-clap', name: 'Split the last clap', hint: 'The last clap makes way for hits on either side of it.', evidence: 'sourced', steps: 5, rows: { clap: '.....', snare: 'x.x.x' } },
    { id: 'snare-run', name: 'Snare run', hint: 'Four snares over the last beat. Better at the end of 8 or 16 bars than every time.', evidence: 'derived', steps: 4, rows: { snare: 'gxxX' } },
  ],
  chords: [
    stab('threes', 'Threes', 'A chord every three 16ths, so it keeps slipping against the kick, then catches up at the end.', ['x..x..x..x..x.x.'], { heard: 'Kerri Chandler, “Track 1 (The Way It Goes)”' }),
    stab('offbeat', 'Offbeat', 'Between the beats, with the open hat.', ['..x-..x-..x-..x-'], { evidence: 'derived' }),
    stab('after-beat', 'Threes, a 16th late', 'Threes that start a 16th late: the first beat is never struck.', ['.x-.x-.x-.x-.x-.'], { heard: 'Jovonn, “Pianos of Gold” (Ian Pooley remix)' }),
    stab('conversation', 'Call and answer', 'Short stabs, one longer one in the middle, and a busy end.', ['..x.xx..x-.x..xx']),
    piano('anthem', 'Two, two, two', 'Two on the beat, two pushed, two at the end. Fits three chords in a bar.', ['x...x..x--x.x.x.'], { heard: 'Marshall Jefferson, “Move Your Body”' }),
    piano('two-bar-piano', 'Two-bar piano', 'On the beats first; the second bar starts late.', ['x...x...x-.x..x.', '..x..x..x-.x..x.']),
    held('held', 'Held', 'One long chord a bar, leaving the movement to the rest.', ['x---------------'], { heard: 'Mr. Fingers, “Can You Feel It”' }),
    held('held-pickups', 'Held, then two short', 'A long chord, then a second bar with a late pickup.', ['x---------------', 'x-------x-.x----'], { evidence: 'derived' }),
  ],
  bass: [
    between('offbeat-bass', 'Offbeat', 'The root, between the kicks.', ['..R-..R-..R-..R-']),
    between('never-on-kick', 'Threes and a rest', 'Runs of root and 5th that never touch a kick. On the record the 5th is below the root, and the notes stay the same when the chord changes.', ['.R5R.R5R.R5.....'], { evidence: 'derived', heard: 'Kerri Chandler, “Checkmate”' }),
    around('threes-bass', 'Threes', 'Every three 16ths, climbing: root, 5th, octave.', ['R--5--O--5--R-O-'], { evidence: 'derived' }),
    onBeat('octaves', 'Octaves', 'Low on the beat, high between. From disco.', ['R.O.R.O.R.O.R.O.'], { evidence: 'derived' }),
    onBeat('eighths', 'Straight 8ths', 'The root, twice a beat.', ['R.R.R.R.R.R.R.R.'], { heard: 'Frankie Knuckles and Jamie Principle, “Your Love” (the chorus)' }),
    onBeat('long-beats', 'Long, on the beats', 'Long roots on every beat, then a bar of rest for the chords to answer.', ['R---R---R---R-R-', ''], { heard: 'Kerri Chandler, “Turn Off the Lights (Who’s Afraid of the Dark)”' }),
  ],
  vamps: [
    { id: 'two-minor', name: 'Two minor chords', hint: 'The safest start in house: home and the fourth.', evidence: 'sourced', heard: 'Black Box, “Everybody Everybody”', mode: 'minor', chords: [['1', 'm7', 4], ['4', 'm7', 4]] },
    { id: 'three-in-a-bar', name: 'Three plain chords in a bar', hint: 'Plain minor chords. Made for the piano riff “Two, two, two”.', evidence: 'sourced', heard: 'Marshall Jefferson, “Move Your Body”', mode: 'minor', chords: [['1', 'min', 1.75], ['4', 'min', 1.25], ['5', 'min', 1]] },
    { id: 'minor-climb', name: 'Home, down, and climbing back', hint: 'Two bars at home, then two major chords leading back.', evidence: 'derived', heard: 'Mr. Fingers, “Can You Feel It”', mode: 'minor', chords: [['1', 'madd9', 8], ['b6', 'maj7', 4], ['b7', 'add9', 4]] },
    { id: 'two-major', name: 'Two major chords, slow', hint: 'Two bars each. Light and open.', evidence: 'sourced', heard: 'Frankie Knuckles, “The Whistle Song”', mode: 'major', chords: [['1', 'maj7', 8], ['4', 'maj7', 8]] },
  ],
};

// ——— Deep house ———

export const DEEP_HOUSE: Lens = compose({
  id: 'deep-house',
  name: 'Deep house',
  base: HOUSE,
  about: 'House with less in it and richer chords: 7ths and 9ths, held or stabbed, often one shape slid around. Small changes instead of fills. Much of it is in the sound, which notes alone can’t give.',
  // Rootless four-note stabs, as in S1: Am9 becomes C E G B.
  texture: { noteCount: 4, rootless: true, low: 55, high: 77 },
  // A soft electric piano for the chords (house/sounds.md: Attack's deep house Rhodes, Kerri Chandler).
  sounds: { chords: 'epiano', bass: 'synthBass', lead: 'epiano', drums: 'kit' },
  feel: {
    text: 'Usually 110 to 125 bpm with a light swing.',
    presets: [
      { name: 'Deep', tempo: 121, swing: 0.3, grid: 16 },
      { name: 'Slower', tempo: 114, swing: 0.3, grid: 16 },
    ],
  },
  leaveOut: ['snare-run', 'split-clap', 'chicago', 'three-in-a-bar'],
  own: {
    grooves: [
      { id: 'stripped', name: 'Stripped', hint: 'The basics and two small hats a bar. The easiest one to build on.', evidence: 'sourced', rows: { kick: [FOUR], clap: [BACK], openHat: [OFF], closedHat: ['.......x.......x'] } },
      { id: 'dusted', name: 'Dusted', hint: 'One extra kick before beat 3 and two faint hats. Wants swing.', evidence: 'sourced', rows: { kick: ['x...x.x.x...x...'], clap: [BACK], openHat: [OFF], closedHat: ['.g.....g........'] } },
      { id: 'rolling', name: 'Rolling, no clap', hint: 'No clap at all: a rim and a shaker carry it.', evidence: 'derived', rows: { kick: [FOUR], openHat: [OFF], closedHat: ['.........g......'], shaker: ['...x.......x....'], rim: ['.x.......x......'] } },
    ],
    chords: [
      stab('threes-late', 'Threes, an 8th late', 'A chord every three 16ths, starting halfway between beats 1 and 2. Short and even.', ['..x..x..x..x..x.']),
      stab('one-chord', 'Around one chord', 'Five stabs a bar, only one of them on a beat. Good when the chord hardly changes.', ['..x-.x..x.x-.x..'], { heard: 'Motor City Drum Ensemble, “Raw Cuts #3”' }),
      stab('two-bar-stabs', 'Two-bar stabs', 'The first bar starts late; the second starts on the beat and is busier.', ['..x.x..x..x..x..', 'x.x.x.xx..x..x..'], { heard: 'Kerri Chandler, “Where Is Love?”' }),
      held('electric-piano', 'Electric piano', 'Two long chords, then the next one comes in early and stays.', ['x-----..x---..n-', '--------------..']),
    ],
    bass: [
      around('skippy', 'Skippy roots and 5ths', 'Light roots and 5ths that fall around the beats and land only on beat 2. Two bars long.', ['.R-.R-.5-.5-..5-', '.R-.R-.5-.5-.5R-'], { heard: 'Frankie Knuckles, “The Whistle Song” (EK 12" mix)' }),
      around('roots-two-bars', 'Roots, two bars', 'Only roots: with the kick on beats 1, 2 and 4, and a few in between, under long chords.', ['R-..R..R-.R.R-..', 'R-..R..R-.R.R.R.'], { heard: 'Kerri Chandler, “Keep Me Inside”' }),
      between('sparse-bass', 'Three a bar', 'Root, root, 7th, between the kicks, with an answer in the second bar.', ['..R-...R......7-', '..R-...5.5....7-']),
      onBeat('two-and-four', 'On 2 and 4', 'Pairs of notes starting under the clap, leaving beats 1 and 3 to the kick. On the record the note never changes.', ['....R-R-....R-R-'], { evidence: 'derived', heard: 'Kerri Chandler, “Mommy What’s a Record”' }),
    ],
    vamps: [
      { id: 'slide-down', name: 'One shape, three chords', hint: 'The same minor 7th shape moved around, as if sampled.', evidence: 'sourced', heard: 'Kerri Chandler, “Come Home” (Kerri’s Mmmh Mix)', mode: 'minor', parallel: true, chords: [['1', 'm7', 4], ['5', 'm7', 2], ['4', 'm7', 2]] },
      { id: 'slide-ninths', name: 'Minor 9ths, climbing', hint: 'One minor 9th shape at three heights.', evidence: 'sourced', heard: 'Kerri Chandler, “Where Is Love?”', mode: 'minor', parallel: true, chords: [['1', 'm9', 4], ['4', 'm9', 1.75], ['5', 'm9', 2.25]] },
      { id: 'slide-outside', name: 'Minor 9ths, out of key', hint: 'One shape slid to chords that share no key. That strangeness is the point.', evidence: 'sourced', mode: 'minor', parallel: true, chords: [['1', 'm9', 4], ['6', 'm9', 4], ['b6', 'm9', 8]] },
    ],
  },
});

// ——— Garage house (New York, New Jersey) ———

export const GARAGE_HOUSE: Lens = compose({
  id: 'garage-house',
  name: 'Garage house (NY/NJ)',
  base: HOUSE,
  about: 'American garage: house with a shuffle. The swing is in the quiet hits on the 16ths in between, and the chords are syncopated. Not UK garage, which is faster and often drops kicks.',
  texture: { noteCount: 4, rootless: false, low: 52, high: 74 },
  feel: {
    text: 'Usually 120 to 127 bpm with a clear swing. Near 130 it starts to sound like UK garage with a straight kick.',
    presets: [
      { name: 'Garage', tempo: 124, swing: 0.44, grid: 16 },
      { name: 'Quick and upbeat', tempo: 128, swing: 0.5, grid: 16 },
    ],
  },
  leaveOut: ['chicago'],
  own: {
    grooves: [
      { id: 'jersey', name: 'Jersey', hint: 'A busy rim that mostly stays away from the beats. Turn up the swing to hear it shuffle.', evidence: 'derived', rows: { kick: [FOUR], clap: [BACK], snare: [BACK], openHat: [OFF], closedHat: ['..gg.......g....'], rim: ['..X..xX...X.xxXx'] } },
      {
        id: 'jersey-90s',
        name: 'Jersey, 90s',
        hint: 'Quiet hats that change from bar to bar, and an extra kick before beat 3 of the second bar.',
        evidence: 'derived',
        rows: { kick: [FOUR, 'x...x.x.x...x...'], clap: [BACK], snare: ['.g..............'], openHat: [OFF], closedHat: ['.........g...g..', '.g...g.....g.g..'] },
      },
      {
        id: 'bumping',
        name: 'Bumping',
        hint: 'Every 16th on the hat, open hats just off the beat, and a second bar that splits its last snare. Good faster.',
        evidence: 'derived',
        rows: { kick: [FOUR, 'x...x...x...x..x'], snare: [BACK, '....x......x.x.x'], closedHat: ['xxXxxxXxxxXxxxXx'], openHat: ['...x.......x.x..'], ride: ['x...............', ''] },
      },
      {
        id: 'broken-kick',
        name: 'Broken kick',
        hint: 'After beat 1 the kick leaves the beat. This is no longer four on the floor: it leans towards 2-step.',
        evidence: 'sourced',
        rows: { kick: ['X......x..X..x..'], snare: ['....x.......x..g'], openHat: [OFF], closedHat: ['.g.......g...g..'], shaker: ['...x.....ggx....', '...x.......x....'] },
      },
    ],
    chords: [
      stab('push-end', 'Push at the end', 'Two early stabs, two in the middle, and one half a beat before the next bar, already on its chord.', ['x..x...x.x....n.'], { heard: 'RiskSoundSystem, “The Sound Is Yours” (Kerri Chandler remix)' }),
      stab('two-bar-push', 'Sparse, leaning ahead', 'Few stabs. The last comes a 16th before the bar line, already on the next chord.', ['.x....x.....x..n', '......x.....x..n'], { heard: 'Kerri Chandler, “Checkmate”' }),
      stab('two-bar-answer', 'Question and answer', 'Pairs in the first bar, threes in the second.', ['..x-.x-...x-..x-', '...x..x..x..x..n'], { heard: 'Kerri Chandler, “Turn Off the Lights (Who’s Afraid of the Dark)”' }),
      stab('long-and-short', 'Long and short', 'Longer stabs, a burst, and the next chord coming in just before the bar line.', ['x-..x-...xx.x.xn', '--..x-..x-..x.x.'], { heard: 'Kerri Chandler, “Atmosphere”' }),
    ],
    bass: [
      around('root-octave', 'Root and octave', 'Low, then high, with a jump up to the next chord at the end of the bar.', ['R-O-..R-.R-....o'], { heard: 'Kerri Chandler, “Track 1 (The Way It Goes)”' }),
      around('two-bar-walk', 'Two bars, moving', 'Roots and 3rds in the first bar, octave jumps in the second.', ['R.R.3..R..3.R..R', 'R.O.R..r..O.RO.O'], { heard: 'Kerri Chandler, “Come Home” (Kerri’s Mmmh Mix)' }),
      around('organ', 'Organ threes', 'Every three 16ths, catching up at the end, for an organ-like bass.', ['R-.R-.O..R-.7.R-'], { evidence: 'derived' }),
    ],
    vamps: [
      { id: 'two-down', name: 'Two plain chords', hint: 'Plain minor chords a step apart, a bar each.', evidence: 'sourced', heard: 'Kerri Chandler, “Checkmate”', mode: 'minor', chords: [['1', 'min', 4], ['b7', 'min', 4]] },
      { id: 'bright-fourth', name: 'Minor with a bright fourth', hint: 'A major chord where minor usually has a minor one, then a suspended chord back home.', evidence: 'derived', heard: 'Armand Van Helden, “You Don’t Know Me”', mode: 'minor', chords: [['1', 'm7', 4], ['4', '6', 2], ['b7', '9sus4', 2]] },
      { id: 'slow-two', name: 'Two chords, two bars each', hint: 'A plain minor chord, then a rich one.', evidence: 'sourced', heard: 'Kerri Chandler, “Keep Me Inside”', mode: 'minor', chords: [['1', 'min', 8], ['4', 'm9', 8]] },
    ],
  },
});

// ——— Soulful house ———

export const SOULFUL_HOUSE: Lens = compose({
  id: 'soulful-house',
  name: 'Soulful house',
  base: HOUSE,
  about: 'House with the keys, percussion and songs of soul and gospel. Most of what makes it soulful is a singer and live players, which notes alone can’t give. The least certain of these genres.',
  texture: { noteCount: 4, rootless: true, low: 54, high: 76 },
  sounds: { chords: 'epiano', bass: 'synthBass', lead: 'epiano', drums: 'kit' },
  stabSteps: 3,
  feel: { text: 'Usually 120 to 126 bpm, with a light swing.', presets: [{ name: 'Soulful', tempo: 124, swing: 0.28, grid: 16 }] },
  leaveOut: ['chicago', 'chicago-new'],
  own: {
    grooves: [
      { id: 'shaker-tambourine', name: 'Shaker and tambourine', hint: 'The basics, carried by a rolling shaker and a loose tambourine.', evidence: 'derived', rows: { kick: [FOUR], clap: [BACK], openHat: [OFF], shaker: ['XgxgXgxgXgxgXgxg'], tambourine: ['.x....x..x....xx'] } },
      { id: 'church', name: 'Tambourine with the clap', hint: 'Shaker throughout, tambourine on 2 and 4, and a quiet snare into the next bar.', evidence: 'mine', rows: { kick: [FOUR], clap: [BACK], openHat: [OFF], shaker: ['XgxgXgxgXgxgXgxg'], tambourine: [BACK], snare: ['...............g'] } },
    ],
    rows: { tambourine: [row('tambourine')('loose', 'Loose', 'Off the beat, busier towards the end.', ['.x....x..x....xx'])] },
    vamps: [
      { id: 'strings', name: 'Three chords in two bars', hint: 'Minor, a warm major, and the minor chord on the fifth.', evidence: 'sourced', heard: 'Masters At Work, “To Be In Love” (MAW dub)', mode: 'minor', chords: [['1', 'm7', 4], ['b3', 'maj7', 2], ['5', 'm7', 2]] },
      { id: 'lift', name: 'Lifting to home', hint: 'Two rising chords that arrive on the minor one.', evidence: 'derived', heard: 'CeCe Peniston, “Finally”', mode: 'minor', chords: [['b6', 'add9', 4], ['b7', '9sus4', 4], ['1', 'min', 8]] },
      { id: 'round-trip', name: 'Around and home', hint: 'Four rich chords, each leading to the next, ending at home.', evidence: 'derived', mode: 'major', chords: [['6', 'm9', 4], ['2', 'm9', 4], ['5', '13', 4], ['1', 'maj9', 4]] },
    ],
  },
  take: [
    { from: DEEP_HOUSE, role: 'chords', ids: ['electric-piano'] },
    { from: GARAGE_HOUSE, role: 'chords', ids: ['push-end', 'long-and-short'] },
    { from: GARAGE_HOUSE, role: 'bass', ids: ['two-bar-walk', 'root-octave'] },
    { from: DEEP_HOUSE, role: 'bass', ids: ['skippy', 'roots-two-bars'] },
    { from: GARAGE_HOUSE, role: 'vamps', ids: ['bright-fourth'] },
  ],
});

// ——— Jazzy house ———

export const JAZZY_HOUSE: Lens = compose({
  id: 'jazzy-house',
  name: 'Jazzy house',
  base: HOUSE,
  about: 'House drums with jazz chords on top: 9ths, 13ths, and chords that lead somewhere. The kick stays on the beat. If jazz drumming took over from that kick, it would be closer to broken beat or nu jazz.',
  texture: { noteCount: 4, rootless: true, low: 52, high: 74 },
  sounds: { chords: 'epiano', bass: 'synthBass', lead: 'epiano', drums: 'kit' },
  stabSteps: 3,
  feel: { text: 'One tutorial puts it at 123 bpm, in the middle of house. It swings its 16ths like house, not its 8ths like jazz.', presets: [{ name: 'Jazzy', tempo: 123, swing: 0.36, grid: 16 }] },
  leaveOut: ['chicago', 'chicago-new', 'three-in-a-bar'],
  own: {
    grooves: [
      { id: 'rim-and-ghosts', name: 'Rim and quiet snares', hint: 'The basics with a loose rim and quiet snares that change in the second bar.', evidence: 'derived', rows: { kick: [FOUR], clap: [BACK], openHat: [OFF], rim: ['...x..x...x...x.'], snare: ['.......g.g......', '...............g'] } },
      { id: 'ride-on-top', name: 'With a ride on top', hint: 'The basics with a loose rim, a closed hat instead of the open one, and a jazz ride as colour. The kick still keeps the time.', evidence: 'mine', rows: { kick: [FOUR], clap: [BACK], rim: ['...x..x...x...x.'], closedHat: [OFF], ride: ['x.xxx.xxx.xxx.xx'] } },
    ],
    rows: { rim: [row('rim')('loose', 'Loose', 'Four hits, none on a beat.', ['...x..x...x...x.'], { evidence: 'derived' })] },
    vamps: [
      { id: 'bright-nine', name: 'Minor 9th and a 13th', hint: 'Back and forth, never arriving. The rich version of two chords.', evidence: 'derived', mode: 'minor', chords: [['1', 'm9', 4], ['4', '13', 4]] },
      { id: 'semitone-home', name: 'Sliding home', hint: 'The last chord sits a semitone above home and slides down into it.', evidence: 'sourced', heard: 'Kerri Chandler, “Harder Gets Higher”', mode: 'minor', chords: [['1', 'm7', 8], ['2', 'm11', 4], ['b2', '9', 4]] },
    ],
  },
  take: [
    { from: JAZZ_MODERN, role: 'vamps', ids: ['sliding-two-fives'] },
    { from: JAZZ_OLD, role: 'vamps', ids: ['two-five-one', 'two-five-one-minor'] },
    { from: JAZZ_OLD, role: 'chords', ids: ['charleston', 'reverse-charleston'], adapt: 'double time', hints: {
      charleston: 'On beats 1 and 3, each with a second chord just before the next beat. Jazz’s rhythm at twice the speed; no house record is known to use it.',
      'reverse-charleston': 'Just after beats 1 and 3, then on 2 and 4. Jazz’s rhythm at twice the speed; no house record is known to use it.',
    } },
    { from: DEEP_HOUSE, role: 'chords', ids: ['electric-piano', 'threes-late'] },
    { from: GARAGE_HOUSE, role: 'chords', ids: ['long-and-short'] },
    { from: JAZZ_OLD, role: 'rows', row: 'ride', ids: ['swing'], adapt: 'double time', hints: { swing: 'The jazz ride at twice the speed: every 8th, and an extra one just before each beat.' } },
    { from: DEEP_HOUSE, role: 'bass', ids: ['skippy', 'roots-two-bars', 'sparse-bass'] },
  ],
});
