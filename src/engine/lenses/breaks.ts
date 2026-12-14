/**
 * Breakbeat, and breaks at house tempo (D45). Sources, and how sure each thing is, are in
 * docs/09-genre-research/breakbeat.
 *
 * Breakbeat is the base. It owns the loud snare on 2 and 4 and an uneven kick, but not the tempo, and
 * the swing comes with the break you choose: some of the famous ones are straight, some clearly
 * swing. That's why a groove here can carry its own `swing`, as measured on the record.
 *
 * The other lens puts that under chords and bass from house. If a straight kick stayed underneath, it
 * would simply be house with an extra drum part, so it isn't offered here.
 *
 * Steps count from 0. Swing only moves the odd ones.
 */

import { compose } from './compose';
import { DRUM_ROWS } from './drums';
import { DEEP_HOUSE, HOUSE } from './house';
import { NO_ROLES, type Evidence, type Lens, type NamedRhythm, type Steps } from './types';

interface Extra {
  evidence?: Evidence;
  heard?: string;
}

const rhythm = (family: string) => (id: string, name: string, hint: string, bars: Steps[], extra: Extra = {}): NamedRhythm => ({ id, name, hint, bars, family, evidence: 'derived', ...extra });
const row = (id: string) => rhythm(DRUM_ROWS.find((r) => r.id === id)!.label);
const answer = rhythm('Around the snare');
const funkBass = rhythm('Funk');
const sub = rhythm('Long and low');

const EIGHTHS = 'x.x.x.x.x.x.x.x.';
const BACK = '....X.......X...';
const FAMOUS = 'Famous breaks';

export const BREAKBEAT: Lens = {
  ...NO_ROLES,
  id: 'breakbeat',
  name: 'Breakbeat',
  group: 'Breaks',
  about: 'A loud snare on 2 and 4, and a kick that isn’t on every beat. It comes from the bars in old funk records where only the drummer plays. Much of its charm is the sound of those records, which notes can’t give.',
  texture: { noteCount: 3, rootless: true, low: 55, high: 76 },
  sounds: { chords: 'stab', bass: 'synthBass', lead: 'pluck', drums: 'kit' },
  anchors: ['snare'],
  stabSteps: 2,
  feel: {
    text: 'Breakbeats come at any speed. The old funk ones are mostly 95 to 138 bpm. How much they swing depends on the break: pick a famous one, and where its swing was measured, it’s offered here.',
    presets: [
      { name: 'Straight', tempo: 112, swing: 0.08, grid: 16 },
      { name: 'Swung', tempo: 96, swing: 0.4, grid: 16 },
    ],
  },
  grooves: [
    { id: 'move', name: 'The basic move', hint: 'A plain beat, but the kick on beat 3 comes half a beat later, and there’s an extra one after beat 1. Nearly all famous breaks have that late kick.', evidence: 'derived', rows: { kick: ['x.x.......x.....'], snare: [BACK], closedHat: [EIGHTHS] } },
    { id: 'move-ghosts', name: 'With quiet snares', hint: 'The same, with soft snares just before and after beat 3, and one into the next bar.', evidence: 'derived', rows: { kick: ['x.x.......x.....'], snare: ['....X..g.g..X..g'], closedHat: [EIGHTHS] } },
    { id: 'early-snare', name: 'Started again early', hint: 'The first beat and a half of a break, then the break again from the start. The second snare comes early.', evidence: 'derived', rows: { kick: ['x.x...x.x.......'], snare: ['....X.....X..g.g'], closedHat: [EIGHTHS] } },
    {
      id: 'amen-two',
      name: 'Amen, two bars',
      hint: 'Bar 1 of the record, then bar 3, where the last snare comes late. The loud ride is the crash from bar 4. Handy as a short loop.',
      evidence: 'derived',
      family: FAMOUS,
      swing: 0.1,
      heard: 'The Winstons, “Amen, Brother”',
      rows: { kick: ['x.x.......xx....', 'x.x.......x.....'], snare: ['....X..g.g..X..g', '....X..g.g....X.'], ride: [EIGHTHS, 'x.x.x.x.x.X.x.x.'] },
    },
    {
      id: 'amen',
      name: 'Amen, all four bars',
      hint: 'Two bars of funk, then the snare is late, then a bar that starts with a hole. The loud ride in bar 4 is a crash on the record. Needs four bars.',
      evidence: 'derived',
      family: FAMOUS,
      swing: 0.1,
      heard: 'The Winstons, “Amen, Brother”',
      rows: {
        kick: ['x.x.......xx....', 'x.x.......xx....', 'x.x.......x.....', '..xx......x.....'],
        snare: ['....X..g.g..X..g', '....X..g.g..X..g', '....X..g.g....X.', '.g..X..g.g....X.'],
        ride: [EIGHTHS, EIGHTHS, EIGHTHS, 'x.x.x.x.x.X.x.x.'],
      },
    },
    {
      id: 'impeach',
      name: 'Impeach the President',
      hint: 'A slow walk with a stumble into beat 3, and an open hat right after it.',
      evidence: 'sourced',
      family: FAMOUS,
      swing: 0.4,
      heard: 'The Honey Drippers, “Impeach the President”',
      rows: { kick: ['x......xx.x...x.'], snare: [BACK], closedHat: ['x.x.x.xxx...x.x.'], openHat: ['..........x.....'] },
    },
    {
      id: 'new-day',
      name: 'It’s a New Day',
      hint: 'Fat and simple. After beat 3 the kick plays twice, and the second one drags.',
      evidence: 'sourced',
      family: FAMOUS,
      swing: 0.44,
      heard: 'The Skull Snaps, “It’s a New Day”',
      rows: { kick: ['x.x.......xx...x'], snare: [BACK], closedHat: [EIGHTHS] },
    },
    {
      id: 'funky-president',
      name: 'Funky President',
      hint: 'Three of its five kicks come just off the beat and late, so it limps. One clear open hat after beat 3. It needs its swing.',
      evidence: 'sourced',
      family: FAMOUS,
      swing: 0.46,
      heard: 'James Brown, “Funky President”',
      rows: { kick: ['x..x...x.xx.....'], snare: ['....X.......X..g'], closedHat: ['x.x.x.x.x...x.x.'], openHat: ['..........X.....'] },
    },
    {
      id: 'funky-drummer',
      name: 'Funky Drummer',
      hint: 'An even stream of hats, a hard snare, and a soft chatter of snare in between.',
      evidence: 'sourced',
      family: FAMOUS,
      swing: 0.07,
      heard: 'James Brown, “Funky Drummer”',
      rows: {
        kick: ['x.x.......x..x..', 'x.x.....g.x..x..'],
        snare: ['....X..g.g.gX..g', '....X..g.g.gX..g'],
        closedHat: ['xxxxxxx.xxxxx.xx', 'xxxxx.xxxxxxx.xx'],
        openHat: ['.......x.....x..', '.....x.......x..'],
      },
    },
    {
      id: 'think',
      name: 'Think',
      hint: 'One kick, two cracks, and a tambourine that never stops. It leaves room for a kick of your own.',
      evidence: 'sourced',
      family: FAMOUS,
      heard: 'Lyn Collins, “Think (About It)”',
      rows: { kick: ['x...............'], snare: ['....X..g.gg.X...'], closedHat: ['x.x.x.x.x.x.x...'], openHat: ['..............x.'], tambourine: ['XxXxXxXxXxXxXxXx'] },
    },
    {
      id: 'cold-sweat',
      name: 'Cold Sweat',
      hint: 'The second snare comes late, then bar 2 has no kick on beat 1. You have to wait for the next one.',
      evidence: 'sourced',
      family: FAMOUS,
      swing: 0.07,
      heard: 'James Brown, “Cold Sweat”',
      rows: { kick: ['x.......x.x.....', '..x.....x.x...x.'], snare: ['....X..g......X.', '.g..X..g....X...'], closedHat: ['x...x.x.x...x.x.', 'x...x.x.x...x.x.'], openHat: ['..x.......x.....', '..x.......x.....'] },
    },
    {
      id: 'apache',
      name: 'Apache, without the bongos',
      hint: 'A plain, strong beat. Every other bar the hat opens with an extra kick. The bongos are half of this record.',
      evidence: 'derived',
      family: FAMOUS,
      swing: 0.12,
      heard: 'Incredible Bongo Band, “Apache”',
      rows: { kick: ['x.x.......x.....', 'x.x...x...x.....'], snare: ['....X....g..X..g'], closedHat: [EIGHTHS, 'x.x.x...x.x.x.x.'], openHat: ['', '......x.........'] },
    },
  ],
  rows: {
    kick: [
      row('kick')('two', 'Only two', 'On 1 and half a beat after 3. The bare bones of a break.', ['x.........x.....'], { evidence: 'sourced' }),
      row('kick')('boom-boom', 'Boom-boom, then one', 'Two at the start, one after beat 3.', ['x.x.......x.....'], { evidence: 'sourced' }),
      row('kick')('double', 'Double after 3', 'Two at the start, two quick ones after beat 3.', ['x.x.......xx....'], { evidence: 'sourced' }),
      row('kick')('pushed', 'Pushed', 'On 1, just before beat 3, and half a beat after it.', ['x......x..x.....'], { evidence: 'sourced' }),
      row('kick')('busy', 'Busy', 'Six kicks a bar, for under a calm snare and hat.', ['x.x...x.x.x...x.'], { evidence: 'sourced', heard: 'James Brown, “Get on the Good Foot”' }),
      row('kick')('no-one', 'No 1 in the second bar', 'The second bar starts without a kick, so the next 1 lands harder.', ['x.x.......x.....', '..x.......x...x.']),
    ],
    snare: [
      row('snare')('plain', 'On 2 and 4', 'Just the two loud ones.', [BACK], { evidence: 'sourced' }),
      row('snare')('ghosts', 'With quiet ones', 'Soft hits just before and after beat 3, and before the next bar.', ['....X..g.g..X..g'], { evidence: 'sourced' }),
      row('snare')('late', 'One late', 'In the second bar the last snare comes half a beat late.', ['....X..g.g..X..g', '....X..g.g....X.'], { evidence: 'sourced' }),
      row('snare')('early', 'One early', 'In the second bar the last snare comes half a beat early.', ['....X.......X...', '....X.....X.....']),
    ],
    closedHat: [
      row('closedHat')('8ths', 'Every 8th', 'Two a beat, as in most breaks.', [EIGHTHS], { evidence: 'sourced' }),
      row('closedHat')('16ths', 'Every 16th', 'Four a beat. The exception, not the rule.', ['xxxxxxxxxxxxxxxx']),
    ],
    openHat: [row('openHat')('after-3', 'After beat 3', 'One a bar, half a beat after 3, where most breaks have a kick.', ['..........x.....'], { evidence: 'sourced' })],
    ride: [row('ride')('8ths', 'Every 8th', 'Instead of the hat, as in Amen. It rings more.', [EIGHTHS], { evidence: 'sourced' })],
    tambourine: [row('tambourine')('16ths', 'Every 16th', 'Loud and soft in turn. It ties a sparse beat together.', ['XxXxXxXxXxXxXxXx'], { evidence: 'sourced' })],
  },
  fills: [
    { id: 'break-pickup', name: 'One quiet snare', hint: 'A soft snare just before the bar line.', evidence: 'sourced', steps: 1, rows: { snare: 'g' } },
    { id: 'break-kick', name: 'One more kick', hint: 'A kick half a beat before the bar line.', evidence: 'sourced', steps: 2, rows: { kick: 'x.' } },
    { id: 'break-late', name: 'Late snare', hint: 'The last loud snare comes half a beat late.', evidence: 'sourced', steps: 4, rows: { snare: '..X.', clap: '....', rim: '....' } },
    { id: 'break-early', name: 'Early snare', hint: 'The last loud snare comes half a beat early.', evidence: 'sourced', steps: 6, rows: { snare: 'X.....', clap: '......', rim: '......' } },
    { id: 'break-hole', name: 'No last snare', hint: 'The snare on beat 4 stays away.', evidence: 'sourced', steps: 4, rows: { snare: '....', clap: '....', rim: '....' } },
    { id: 'break-roll', name: 'Snare roll', hint: 'A short roll that gets louder.', evidence: 'derived', steps: 5, rows: { snare: 'ggxx.' } },
  ],
  chords: [
    answer('after-three', 'Answer after beat 3', 'Waits for the bass, then comes in half a beat after 3 and rings through the snare.', ['..........X---..'], { heard: 'The Honey Drippers, “Impeach the President” (the guitar, once the band is in)' }),
    answer('hole-on-three', 'One long one on beat 3', 'Two short chords, a longer one on beat 3, and one more right after it. Leave beat 3 free in the bass.', ['x...x...x--x....'], { heard: 'James Brown, “Sex Machine” (the guitar)' }),
    answer('with-snare', 'With the snares', 'Seven chords a bar. Two land on beats 2 and 4, where the loud snares usually are, and the last one is the longest.', ['x-x-X--x-x-xX---'], { heard: 'The Winstons, “Amen, Brother” (the organ, before the break)' }),
    answer('four-bars', 'Stabs and silence', 'A few short chords in four bars, with long gaps.', ['x.....xx........', '....x...x--x....', 'x.....xx........', '......xxxx......']),
  ],
  bass: [
    funkBass('high-pairs', 'High pairs, low end', 'High pairs, then a deep long note after beat 3. This is the whole bass line of that record: learn from it, and change it for your own.', ['OO....OO..R-----'], { evidence: 'sourced', heard: 'James Brown, “Hot Pants”' }),
    funkBass('jumps', 'Big jumps', 'Root, octave and 5th, all over the bar.', ['R-..O-.5R.5-R-5-'], { heard: 'James Brown, “Super Bad” (every other bar)' }),
    funkBass('three-three', 'Three, then silence', 'Three notes, three 16ths apart, then silence. “Chameleon” and “Jungle Boogie” start with this rhythm.', ['R--R..R-........']),
    funkBass('with-kick', 'Where the kick usually is', 'On 1 and half a beat after 3. Most breaks have a kick in both places.', ['R-........R-....']),
  ],
  vamps: [
    { id: 'funk-pair', name: 'Minor, then bright', hint: 'A minor chord and the major one a fourth higher, a bar each. The best-known pair in funk.', evidence: 'sourced', heard: 'Herbie Hancock, “Chameleon”', mode: 'minor', chords: [['1', 'm7', 4], ['4', '7', 4]] },
    { id: 'funk-one', name: 'One funk chord', hint: 'It never moves, and it isn’t waiting to: in funk this chord is home.', evidence: 'derived', heard: 'James Brown, “Sex Machine” (until the bridge)', mode: 'major', chords: [['1', '9', 16]] },
    { id: 'rave-three', name: 'Three plain minor chords', hint: 'Plain minor chords on 1, 4 and 5, as in rave. How long each lasts is a guess.', evidence: 'derived', heard: 'The Prodigy, “No Good (Start the Dance)”', mode: 'minor', chords: [['1', 'min', 4], ['4', 'min', 4], ['5', 'min', 8]] },
  ],
};

export const HOUSE_BREAKS: Lens = compose({
  id: 'house-breaks',
  name: 'House breaks',
  base: BREAKBEAT,
  about: 'House with another beat: a broken kick and a loud snare, under house’s chords and bass. Long, soft chords come first here: they leave room for busy drums.',
  texture: { noteCount: 4, rootless: true, low: 54, high: 76 },
  sounds: { chords: 'pads', bass: 'synthBass', lead: 'pluck', drums: 'kit' },
  stabSteps: 3,
  feel: {
    text: 'Roughly 120 to 132 bpm, straight or with a light swing. Most old breaks bring their own swing: pick one and it’s offered here.',
    presets: [
      { name: 'Straight', tempo: 128, swing: 0, grid: 16 },
      { name: 'Light swing', tempo: 124, swing: 0.12, grid: 16 },
    ],
  },
  leaveOut: ['move', 'four-bars', 'break-roll'],
  own: {
    grooves: [
      {
        id: 'breakbeat-house',
        name: 'Breakbeat house',
        hint: 'House hats and a clap, but the kick walks like a break.',
        evidence: 'sourced',
        rows: { kick: ['x......x..x.....', 'x......x..x...x.'], snare: ['....x.......x...'], clap: ['....x.......x...'], closedHat: ['g.x.g.x.x.x.g.x.', 'g.x.g.x.x.x.g.xx'], openHat: ['..xg..x...x...x.'] },
      },
      {
        id: 'missing-kicks',
        name: 'A bar without kick',
        hint: 'Two kicks a bar, a snare that comes early every other bar, and no kick at all in bar 3. Needs four bars.',
        evidence: 'derived',
        rows: {
          kick: ['x.....x.........', 'x.....x.........', '', 'x.....x.........'],
          snare: ['....X....g..X...', '....X.....X.....', '....X....g..X...', '....X.....X...X.'],
          ride: ['x.g.x.x.x.g.X...', 'x.g.x.x.x.X.....', 'x.g.x.x.x.g.X...', 'x.g.x.x.x.X.....'],
        },
      },
      {
        id: 'two-kicks',
        name: 'Two kicks and a rim',
        hint: 'Very open. In the second bar the snare on beat 4 stays away.',
        evidence: 'sourced',
        rows: { kick: ['x.........x.....'], snare: ['....x.......x...', '....x...........'], rim: ['....x..x....x...', '....x..x........'], closedHat: ['x....x....x...x.', 'x....x....x..x..'], shaker: ['..x....x........'] },
      },
      {
        id: 'electro-kick',
        name: 'Stuttering kick',
        hint: 'Five or six quick kicks a bar, mostly where the old breaks put them, with quiet, even hats.',
        evidence: 'derived',
        rows: { kick: ['xxx....x.xx.....', 'x.x....x..x..x..'], snare: [BACK], closedHat: ['gggggggggggggggg'] },
      },
    ],
    rows: {
      openHat: [row('openHat')('offbeats', 'Between the beats', 'The house hat. It makes any broken kick sound like a dance floor.', ['..x...x...x...x.'], { evidence: 'sourced' })],
      shaker: [row('shaker')('two', 'Two a bar', 'One after beat 1, one before beat 3.', ['..x....x........'], { evidence: 'sourced' })],
    },
    chords: [
      rhythm('Long chords')('after-three-long', 'Long, after beat 3', 'One soft chord a bar, coming in half a beat after 3.', ['..........x-----']),
      rhythm('Piano riffs')('rave-piano', 'Rave piano', 'One long, then four in threes that pull against the beat.', ['x---x--x--x--x--'], { heard: 'Love Regenerator, “Hypnagogic (I Can’t Wait)”' }),
    ],
    bass: [
      sub('long-sub', 'Long notes', 'Very few notes, each held until the next: the root, then the 3rd. Where the chord changes, it moves to the new root.', ['R-----3---------', '----------------', 'R-----3---------', '----------5-----']),
    ],
    vamps: [
      { id: 'falling-minor', name: 'Falling, in minor', hint: 'A minor chord, two major chords stepping down, then the minor chord on the fourth. How long each lasts is a guess.', evidence: 'derived', heard: 'Overmono, “Good Lies”', mode: 'minor', chords: [['1', 'min', 4], ['b7', 'maj', 4], ['b6', 'maj', 4], ['4', 'min', 4]] },
      { id: 'floating-major', name: 'Two soft major chords', hint: 'Starts away from home and floats back. How long each lasts is a guess.', evidence: 'derived', heard: 'The Chemical Brothers, “Star Guitar”', mode: 'major', chords: [['4', 'maj7', 4], ['1', 'maj7', 4]] },
    ],
  },
  take: [
    { from: HOUSE, role: 'chords', ids: ['held', 'held-pickups'] },
    { from: DEEP_HOUSE, role: 'chords', ids: ['electric-piano', 'threes-late', 'two-bar-stabs'] },
    { from: HOUSE, role: 'chords', ids: ['threes', 'two-bar-piano'], hints: { threes: 'A chord every three 16ths, so it keeps slipping against the beat, then catches up at the end.' } },
    // House describes its bass lines by how they treat a kick on every beat. There's none here.
    {
      from: DEEP_HOUSE,
      role: 'bass',
      ids: ['skippy', 'roots-two-bars', 'sparse-bass', 'offbeat-bass'],
      family: 'From house',
      hints: {
        'roots-two-bars': 'Only roots: on beats 1, 2 and 4, with a few in between, under long chords.',
        'sparse-bass': 'Root, root, 7th, with an answer in the second bar.',
        'offbeat-bass': 'The root, halfway between the beats.',
      },
    },
    { from: HOUSE, role: 'vamps', ids: ['two-minor', 'minor-climb', 'two-major'] },
    { from: DEEP_HOUSE, role: 'vamps', ids: ['slide-down', 'slide-ninths'] },
  ],
});
