/**
 * Drum and bass, from docs/09-genre-research/drum-and-bass/ (D68). One lens, built on liquid and
 * rollers, with halftime and programmed jungle as feels inside it.
 *
 * The drums are programmed hits on a kit, never chopped breaks (D63). An "Amen" here is the record's
 * hits typed in as notes. No drum and bass record has been transcribed in any source we found: the
 * patterns are from lessons (Attack, MusicRadar, Native Instruments), from the famous breaks
 * transcribed for breakbeat, or worked out from those. `heard` names a record only where a source
 * ties the pattern to it.
 *
 * Steps count from 0. Swing only moves the odd ones.
 */

import { DRUM_ROWS } from './drums';
import type { Evidence, Lens, NamedRhythm, Steps } from './types';

interface Extra {
  evidence?: Evidence;
  heard?: string;
}

const rhythm = (family: string) => (id: string, name: string, hint: string, bars: Steps[], extra: Extra = {}): NamedRhythm => ({ id, name, hint, bars, family, evidence: 'derived', ...extra });
const row = (id: string) => rhythm(DRUM_ROWS.find((r) => r.id === id)!.label);
const sub = rhythm('Sub');
const rolling = rhythm('Rolling');
const reese = rhythm('Reese');
const held = rhythm('Held chords');
const played = rhythm('Played chords');

const TWO_STEP_KICK = 'x.........x.....';
const BACK = '....X.......X...';
const EARLY_KICK = 'x.....x.........';
const EARLY_SNARE = '....X.....X.....';
const EIGHTHS = 'x.x.x.x.x.x.x.x.';
const LEANING = 'X.x.X.x.X.x.X.x.';
const RAW_HATS = 'x.x.x.x.x.xgxgx.';
const FIZZ = '.g.g.g.g.g.g.g.g';
/** The early-snare bar of Attack's “Incessant”, its ghost run folded into the snare row. */
const INCESSANT_SNARE = '.g..X...g.X.gggg';
const JUNGLE = 'Jungle, typed in';
const HALF = 'Halftime';
const AMEN = 'The Winstons, “Amen, Brother”';

export const DRUM_AND_BASS: Lens = {
  id: 'drum-and-bass',
  name: 'Drum and bass',
  group: 'Drum and bass',
  about: 'Fast drums, around 174 bpm, and a bass that moves half as fast. The standard beat is the two-step: a kick, a loud snare on 2 and 4, and a second kick just before the second snare. Liquid adds soft jazzy chords, rollers a long bass note that hardly changes.',
  texture: { noteCount: 4, rootless: true, low: 55, high: 77 },
  sounds: { chords: 'epiano', bass: 'synthBass', lead: 'pluck', drums: 'kit' },
  stabSteps: 4,
  anchors: ['kick', 'snare'],
  drumRows: ['crash'],
  feel: {
    text: 'Today nearly all of it is 172 to 176 bpm. Early jungle was about 160, and went up over the 90s. It’s nearly straight: lessons swing it 50 to 60% at most, often only the soft notes. Halftime keeps the tempo and moves the snare to beat 3, so it feels half as fast.',
    presets: [
      { name: 'Liquid', tempo: 174, swing: 0.08, grid: 16 },
      { name: 'Rollers', tempo: 174, swing: 0, grid: 16 },
      { name: 'Jungle', tempo: 165, swing: 0.1, grid: 16 },
    ],
  },
  grooves: [
    {
      id: 'two-step',
      name: 'Two-step',
      hint: 'The standard beat. The second kick comes half a beat after beat 3, just before the snare, under a steady ride and two soft hats.',
      evidence: 'sourced',
      heard: 'Alex Reece, “Pulp Fiction” (named as the record that made this beat the standard)',
      rows: { kick: [TWO_STEP_KICK], snare: [BACK], closedHat: [RAW_HATS], ride: [EIGHTHS] },
    },
    {
      id: 'rollers',
      name: 'Rollers',
      hint: 'Not too broken: the two-step with two quiet snares around beat 3 and a soft fizz of open hats in between, the same in every bar.',
      evidence: 'derived',
      rows: { kick: [TWO_STEP_KICK], snare: ['....X..g.g..X...'], closedHat: [EIGHTHS], openHat: [FIZZ] },
    },
    {
      id: 'early-snare',
      name: 'Early snare',
      hint: 'The second snare comes half a beat early, the kick moves with it, and a run of ghost notes leads into the next bar.',
      evidence: 'sourced',
      rows: { kick: [EARLY_KICK], snare: [INCESSANT_SNARE], closedHat: [EIGHTHS], openHat: [FIZZ], ride: [EIGHTHS] },
    },
    {
      id: 'two-bar',
      name: 'Plain bar, then early',
      hint: 'One plain two-step bar, then a bar with the early snare and a soft run into the next phrase.',
      evidence: 'derived',
      rows: { kick: [TWO_STEP_KICK, EARLY_KICK], snare: [BACK, INCESSANT_SNARE], closedHat: [EIGHTHS, RAW_HATS] },
    },
    {
      id: 'late-snare',
      name: 'Late snare',
      hint: 'In the second bar the last snare comes half a beat late, and the beat stumbles forward.',
      evidence: 'derived',
      rows: { kick: [TWO_STEP_KICK], snare: [BACK, '....X.........X.'], closedHat: [LEANING] },
    },
    {
      id: 'neuro',
      name: 'Neuro step',
      hint: 'The second kick comes just before beat 3 instead of after it: tighter and more mechanical.',
      evidence: 'derived',
      rows: { kick: ['x......x........'], snare: [BACK], closedHat: [LEANING] },
    },
    {
      id: 'four-bar',
      name: 'Four bars with a crash',
      hint: 'A crash, three steady bars with quiet snares around beat 3, then the early snare pulls you back to the start. Needs four bars.',
      evidence: 'derived',
      rows: {
        crash: ['X...............', '', '', ''],
        kick: [TWO_STEP_KICK, TWO_STEP_KICK, TWO_STEP_KICK, EARLY_KICK],
        snare: ['....X..g.g..X...', '....X..g.g..X...', '....X..g.g..X...', INCESSANT_SNARE],
        closedHat: [EIGHTHS],
        ride: [EIGHTHS],
      },
    },
    {
      id: 'halftime',
      name: 'Halftime',
      hint: 'The same speed, but one snare a bar, on beat 3. Your head nods half as fast.',
      evidence: 'sourced',
      family: HALF,
      rows: { kick: [TWO_STEP_KICK], snare: ['........X.......'], closedHat: [LEANING] },
    },
    {
      id: 'halftime-heavy',
      name: 'Halftime, heavy',
      hint: 'A heavy kick, a snare on beat 3, and open hats in between. In the second bar the kick comes a beat late.',
      evidence: 'sourced',
      family: HALF,
      rows: { kick: ['X...............', '....x...........'], snare: ['........X.......', '........x.......'], openHat: ['....x.......x...'] },
    },
    {
      id: 'amen-restart',
      name: 'Amen, started again',
      hint: 'The first beat and a half of the Amen, then the Amen again from the start. That gives an early snare with soft ones behind it, the jungle sound in notes.',
      evidence: 'derived',
      family: JUNGLE,
      swing: 0.1,
      heard: AMEN,
      rows: { kick: ['x.x...x.x.......'], snare: ['....X.....X..g.g'], ride: [EIGHTHS] },
    },
    {
      id: 'amen-two',
      name: 'Amen, two bars',
      hint: 'Bar 1 of the record, then bar 3, where the last snare comes late, with the crash. At this speed the two quick kicks after beat 3 get tight: take one out if it clutters.',
      evidence: 'derived',
      family: JUNGLE,
      swing: 0.1,
      heard: AMEN,
      rows: {
        kick: ['x.x.......xx....', 'x.x.......x.....'],
        snare: ['....X..g.g..X..g', '....X..g.g....X.'],
        ride: [EIGHTHS, 'x.x.x.x.x...x.x.'],
        crash: ['', '..........X.....'],
      },
    },
    {
      id: 'think',
      name: 'Think, at jungle speed',
      hint: 'One kick, two cracks and a tambourine rattling in 16ths. Jungle tracks opened with it. Add a kick of your own.',
      evidence: 'sourced',
      family: JUNGLE,
      heard: 'Lyn Collins, “Think (About It)”; at jungle tempo, Lemon D, “This Is L.A.”',
      rows: { kick: ['x...............'], snare: ['....X..g.gg.X...'], closedHat: ['x.x.x.x.x.x.x...'], openHat: ['..............x.'], tambourine: ['XxXxXxXxXxXxXxXx'] },
    },
  ],
  rows: {
    kick: [
      row('kick')('two-step', 'Two-step', 'On 1, and half a beat after beat 3.', [TWO_STEP_KICK], { evidence: 'sourced' }),
      row('kick')('early', 'With the early snare', 'On 1, and half a beat after beat 2.', [EARLY_KICK], { evidence: 'sourced' }),
      row('kick')('neuro', 'Just before 3', 'On 1, and a 16th before beat 3.', ['x......x........'], { evidence: 'sourced' }),
      row('kick')('one', 'Only on 1', 'One kick a bar, for under a busy snare or in halftime.', ['x...............'], { evidence: 'sourced' }),
    ],
    snare: [
      row('snare')('backbeat', 'On 2 and 4', 'Just the two loud ones.', [BACK], { evidence: 'sourced' }),
      row('snare')('ghosts', 'With two quiet ones', 'A soft hit just before and just after beat 3.', ['....X..g.g..X...']),
      row('snare')('early', 'Early', 'The second loud one half a beat early.', [EARLY_SNARE], { evidence: 'sourced' }),
      row('snare')('ghost-run', 'Early, with a soft run', 'The early snare, and four quiet ones into the next bar.', [INCESSANT_SNARE], { evidence: 'sourced' }),
      row('snare')('late', 'Late in bar 2', 'In the second bar the last one comes half a beat late.', [BACK, '....X.........X.']),
      row('snare')('halftime', 'Only on 3', 'One snare a bar. Halftime.', ['........X.......'], { evidence: 'sourced' }),
    ],
    closedHat: [
      row('closedHat')('8ths', 'Every 8th, leaning', 'Two a beat, louder on the beat.', [LEANING], { evidence: 'sourced' }),
      row('closedHat')('soft-pair', 'With two soft ones', 'Every 8th, and a soft flutter before beat 4.', [RAW_HATS], { evidence: 'sourced' }),
      row('closedHat')('16ths', 'Every 16th', 'Loud and soft in turn. Driving, as in some jungle.', ['xgxgxgxgxgxgxgxg']),
    ],
    openHat: [
      row('openHat')('fizz', 'Soft, in between', 'Quiet open hats between the 8ths: with the closed ones, a fizz of 16ths.', [FIZZ], { evidence: 'sourced' }),
      row('openHat')('halftime', 'Between kick and snare', 'For halftime: one after the kick, one after the snare.', ['....x.......x...'], { evidence: 'sourced' }),
    ],
    ride: [row('ride')('8ths', 'Every 8th', 'A washy layer of air over everything, as a break would give.', [EIGHTHS], { evidence: 'sourced' })],
    crash: [
      row('crash')('start', 'Once, at the start', 'On the first beat of four bars. In a song, only at the start of each 8 or 16.', ['X...............', '', '', '']),
      row('crash')('start-two', 'At the start of two bars', 'On the first beat of every second bar: for a short, busy part.', ['X...............', ''], { evidence: 'mine' }),
    ],
  },
  fills: [
    { id: 'dnb-extra-snare', name: 'One more snare', hint: 'An extra snare on the last 8th, which throws you into the next bar.', evidence: 'sourced', steps: 2, rows: { snare: 'x.' } },
    { id: 'dnb-ghost-run', name: 'Soft run', hint: 'Four quiet snares in the last beat.', evidence: 'sourced', steps: 4, rows: { snare: 'gggg' } },
    { id: 'dnb-late', name: 'Late snare', hint: 'The last loud snare comes half a beat late.', evidence: 'derived', steps: 4, rows: { snare: '..X.' } },
    { id: 'dnb-early', name: 'Early snare', hint: 'The last loud snare comes half a beat early.', evidence: 'sourced', steps: 6, rows: { snare: 'X.....' } },
    { id: 'dnb-roll', name: 'Snare roll', hint: 'The snare runs in 16ths for the last two beats, getting louder, and the hats stop.', evidence: 'mine', steps: 8, rows: { snare: 'xxxxXXXX', closedHat: '........', ride: '........' } },
  ],
  chords: [
    held('bar', 'A bar each', 'One soft chord on beat 1, held the whole bar.', ['x---------------'], { evidence: 'sourced' }),
    held('two-bars', 'Two bars each', 'Held for two bars: a slow wash under fast drums.', ['x---------------', '----------------']),
    played('pushed', 'Coming in early', 'Held, but the next chord comes in a 16th early, as in house. Not found in a drum and bass source.', ['x-------------n-'], { evidence: 'mine' }),
    played('dotted', 'Every six 16ths', 'The chord again every six 16ths, so it drifts across the beat and starts over each bar.', ['x-----x-----x---'], { evidence: 'mine' }),
  ],
  bass: [
    sub('long', 'One long note', 'The root, held the whole bar. Simple and deep: the weight is in the sound.', ['R---------------']),
    sub('dotted', 'Every six 16ths', 'The root three times a bar, never on beats 2, 3 or 4. It rolls forward and starts over on beat 1.', ['R-----R-----R---']),
    sub('dotted-two', 'Two bars, rolling forward', 'A note every six 16ths, the 5th in the second bar, and one longer gap so it lands back on beat 1 every two bars.', ['R----.R----.R---', '---.5-----5-----'], { evidence: 'sourced' }),
    sub('octave', 'Root and octave', 'A long root and the octave above at the end of the bar.', ['R-----------O---'], { evidence: 'mine' }),
    rolling('roller', 'One note for four bars', 'A single root held for four bars. The roll is in the sound moving inside it, not in new notes.', ['R---------------', '----------------', '----------------', '----------------'], {
      evidence: 'sourced',
      heard: 'Kings of the Rollers, “Somebody Else” (as an Attack lesson rebuilds it)',
    }),
    rolling('16ths', 'Rolling 16ths', 'Short roots in a steady run of 16ths. In trance and techno that’s what rolling means; in drum and bass it more often means long notes.', ['R.RR.RR.R.RR.RR.'], { evidence: 'mine' }),
    reese('reese-two', 'Held, two bars', 'Root for a bar and a half, then the 7th: long notes, and the sound does the moving.', ['R---------------', '--------7-------'], { evidence: 'mine' }),
    reese('reese-fifth', 'Root and 5th, held', 'Two long notes a bar, legato, for a reese that slides between them.', ['R-------5-------'], { evidence: 'mine' }),
  ],
  vamps: [
    { id: 'liquid', name: 'Liquid loop', hint: 'A minor 9th, a major 7th, a minor 7th on the fifth, home. The chords seem to glide rather than change.', evidence: 'sourced', mode: 'minor', chords: [['1', 'm9', 4], ['b3', 'maj7', 4], ['5', 'm7', 4], ['1', 'm9', 4]] },
    { id: 'same-notes', name: 'Same notes, new bass', hint: 'A minor 9th and the major 7th a minor 3rd up share four notes. Only the bass moves, and the mood turns from sad to warm.', evidence: 'derived', mode: 'minor', chords: [['1', 'm9', 8], ['b3', 'maj7', 8]] },
    { id: 'bright-end', name: 'Brightening at the end', hint: 'The liquid loop, but it ends on a major chord on the fifth, which lifts it. The fourth chord stands in for a chord over another bass note.', evidence: 'derived', mode: 'minor', chords: [['1', 'm9', 4], ['b3', 'maj7', 4], ['b6', 'maj7', 4], ['5', 'maj', 4]] },
    { id: 'one-chord', name: 'One chord', hint: 'One minor 9th for four bars, under a roller bass: little changes, and that’s the point.', evidence: 'derived', mode: 'minor', chords: [['1', 'm9', 16]] },
    { id: 'dark-fifths', name: 'Dark, bare fifths', hint: 'Bare chords with no major or minor colour. The last one rubs a semitone above home, which sounds menacing. How long each lasts is a guess.', evidence: 'derived', mode: 'minor', parallel: true, chords: [['1', '5', 4], ['b3', '5', 4], ['1', '5', 4], ['b2', '5', 4]] },
  ],
};

export const DNB_LENSES: Lens[] = [DRUM_AND_BASS];
