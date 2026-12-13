/**
 * The words the app uses, explained for someone who doesn't know them (P9, FR-X5). Each is written
 * once, and shows up wherever the word does: in a description (link.ts), and in the reader.
 *
 * `short` has to be enough on its own. `more` is for who wants it. Both come from the checked
 * research in docs/09, or are plain definitions. If you have to look something up elsewhere to
 * understand a text here, the text failed.
 */

import type { LaneFunction } from '../engine/model/types';

/** Something in a lens that lets you hear it: the role, and the id there. A drum row is "rows:snare". */
export interface Hear {
  lensId: string;
  lane: LaneFunction;
  role: 'grooves' | 'chords' | 'bass' | 'vamps' | 'fills' | `rows:${string}`;
  id: string;
  /** What to notice. */
  notice?: string;
}

export interface Word {
  id: string;
  name: string;
  group: 'Time' | 'Drums' | 'Notes and chords' | 'Playing' | 'In this app';
  /** How it can appear in a text, in lower case. Left out: it's in the list, but never marked. */
  forms?: string[];
  short: string;
  more?: string;
  hear?: Hear;
  /** Words that help to understand it, or belong with it. */
  see?: string[];
}

export const WORDS: Word[] = [
  // ——— Time ———
  { id: 'beat', name: 'Beat', group: 'Time', short: 'What you tap your foot to. Nearly all this music counts them in fours.', see: ['bar', 'offbeat'] },
  { id: 'bar', name: 'Bar', group: 'Time', short: 'Four beats together. “Beat 3 of bar 2” is the third tap in the second group of four.', see: ['beat'] },
  { id: 'eighth', name: '8th', group: 'Time', forms: ['8th', '8ths'], short: 'Half a beat. There are eight in a bar.', see: ['sixteenth', 'offbeat'] },
  {
    id: 'sixteenth',
    name: '16th',
    group: 'Time',
    forms: ['16th', '16ths'],
    short: 'A quarter of a beat: the smallest step in this app. There are sixteen in a bar.',
    more: 'A drum machine has sixteen buttons for exactly this. Most of what gives house and techno their character happens in these small steps.',
    see: ['eighth', 'swing'],
  },
  {
    id: 'offbeat',
    name: 'Offbeat',
    group: 'Time',
    forms: ['offbeat', 'offbeats', 'off the beat', 'between the beats', 'halfway between'],
    short: 'Halfway between two beats: the “and” when you count “one and two and”.',
    hear: { lensId: 'house', lane: 'drums', role: 'rows:openHat', id: 'offbeats', notice: 'The open hat that makes house sound like house.' },
    see: ['beat', 'syncopation'],
  },
  {
    id: 'backbeat',
    name: 'Backbeat',
    group: 'Time',
    forms: ['backbeat'],
    short: 'Beats 2 and 4, where a snare or clap usually lands.',
    more: 'It holds nearly all pop and dance music together. In techno it’s optional: without it, the bar starts to roll instead of swaying.',
    hear: { lensId: 'house', lane: 'drums', role: 'grooves', id: 'core' },
    see: ['snare', 'clap'],
  },
  {
    id: 'four-floor',
    name: 'Four on the floor',
    group: 'Time',
    forms: ['four on the floor', 'kick on every beat'],
    short: 'A kick on each of the four beats. House and techno are built on it.',
    hear: { lensId: 'house', lane: 'drums', role: 'grooves', id: 'core' },
    see: ['kick', 'break'],
  },
  {
    id: 'syncopation',
    name: 'Syncopation',
    group: 'Time',
    forms: ['syncopated', 'syncopation'],
    short: 'A hit where you don’t expect one, with a gap where you do. It’s what makes a rhythm pull.',
    see: ['offbeat', 'push', 'threes'],
  },
  {
    id: 'swing',
    name: 'Swing',
    group: 'Time',
    forms: ['swing', 'swings', 'swung', 'shuffle'],
    short: 'Every second small step comes a little late, so the rhythm goes long-short instead of even.',
    more: 'It only moves the steps in between. A beat with only kicks, claps and offbeat hats sounds the same however far you turn it: you hear swing in the quiet hits. Early Chicago house has hardly any, garage a lot. Jazz swings its 8ths, house its 16ths.',
    hear: { lensId: 'garage-house', lane: 'drums', role: 'grooves', id: 'jersey', notice: 'Turn the swing from 0 to about 45 and listen to the rim.' },
    see: ['sixteenth', 'ghost'],
  },
  {
    id: 'threes',
    name: 'Groups of three',
    group: 'Time',
    forms: ['every three 16ths', 'three 16ths', 'in threes', 'threes'],
    short: 'A hit every three 16ths. A bar has sixteen, which three doesn’t fit into, so it slides against the beat until it has to catch up.',
    more: 'You’ll find it everywhere: in house stabs, in the echoes of dub techno, in rave piano and in funk bass.',
    hear: { lensId: 'house', lane: 'chords', role: 'chords', id: 'threes', notice: 'The last two are closer together: that’s the catching up.' },
    see: ['syncopation', 'stab'],
  },
  { id: 'loop', name: 'Loop', group: 'Time', forms: ['loop', 'loops'], short: 'A few bars that repeat. Most dance music is made of loops that come in, go out and change slowly.', see: ['vamp', 'fill'] },

  // ——— Drums ———
  { id: 'kick', name: 'Kick', group: 'Drums', short: 'The lowest drum: the thump.', see: ['four-floor'] },
  { id: 'snare', name: 'Snare', group: 'Drums', short: 'The sharp crack, usually on beats 2 and 4.', see: ['backbeat', 'clap', 'ghost'] },
  { id: 'clap', name: 'Clap', group: 'Drums', short: 'Does the snare’s job in a lot of house, often together with it.', see: ['backbeat'] },
  { id: 'closed-hat', name: 'Closed hat', group: 'Drums', forms: ['closed hat', 'closed hats'], short: 'Two small cymbals held shut: a short “tick”.', see: ['open-hat'] },
  { id: 'open-hat', name: 'Open hat', group: 'Drums', forms: ['open hat', 'open hats'], short: 'The same two cymbals let go: a longer “tsss”. In house it plays between the beats.', see: ['closed-hat', 'offbeat'] },
  { id: 'rim', name: 'Rim', group: 'Drums', forms: ['rim'], short: 'The stick on the edge of the snare: a dry “tock”. Often the part that plays around with the beat.', hear: { lensId: 'house', lane: 'drums', role: 'rows:rim', id: 'crossing' } },
  {
    id: 'ride',
    name: 'Ride',
    group: 'Drums',
    forms: ['ride'],
    short: 'A big cymbal that rings: “ding”.',
    more: 'In jazz it keeps the time, and the kick hardly plays. In house and techno it’s an extra layer that makes a part sound bigger.',
    hear: { lensId: 'breakbeat', lane: 'drums', role: 'grooves', id: 'amen-two', notice: 'The ride plays where you’d expect a hat.' },
  },
  {
    id: 'ghost',
    name: 'Ghost note',
    group: 'Drums',
    forms: ['ghost note', 'ghost notes', 'ghosts', 'quiet snare', 'quiet snares', 'quiet hits', 'soft snares'],
    short: 'A hit so quiet that you feel it more than you hear it.',
    more: 'Take them away and the beat still works, but it stops moving. In the drum grid they’re the small dots. Shift-click a hit to make it accented, quiet or normal.',
    hear: { lensId: 'breakbeat', lane: 'drums', role: 'grooves', id: 'move-ghosts', notice: 'Compare it with “The basic move”: only the quiet ones are different.' },
    see: ['snare', 'swing'],
  },
  {
    id: 'fill',
    name: 'Fill',
    group: 'Drums',
    forms: ['fill', 'fills'],
    short: 'A small change at the end of a few bars that says: here comes the start again.',
    more: 'In deep house and techno the changes are tiny: one kick less can be enough. Big ones are for every 8 or 16 bars.',
    hear: { lensId: 'house', lane: 'drums', role: 'fills', id: 'kick-out' },
  },
  {
    id: 'break',
    name: 'Break',
    group: 'Drums',
    forms: ['break', 'breaks', 'breakbeat', 'breakbeats'],
    short: 'The few bars in an old funk or soul record where only the drummer plays. Also: any beat that behaves like it, with a kick that isn’t on every beat.',
    more: 'DJs repeated those bars, and producers cut them up. The same few records are under thousands of hip-hop, rave and house tracks.',
    hear: { lensId: 'breakbeat', lane: 'drums', role: 'grooves', id: 'amen' },
    see: ['ghost', 'four-floor'],
  },

  // ——— Notes and chords ———
  { id: 'semitone', name: 'Semitone', group: 'Notes and chords', forms: ['semitone', 'semitones', 'half step'], short: 'The smallest step there is: to the very next key on a piano, black or white.', see: ['octave'] },
  { id: 'octave', name: 'Octave', group: 'Notes and chords', forms: ['octave', 'octaves'], short: 'The same note, higher or lower. From one C to the next C.', hear: { lensId: 'house', lane: 'bass', role: 'bass', id: 'octaves' } },
  {
    id: 'chord',
    name: 'Chord',
    group: 'Notes and chords',
    short: 'Three or more notes that belong together. Its name says how it’s built: the note it starts from, then what kind it is.',
    more: 'Am is A with “m” for minor. The numbers are extra notes: Am7 and Am9 are the same chord with more colour.',
    see: ['root', 'minor', 'seventh', 'ninth'],
  },
  {
    id: 'root',
    name: 'Root',
    group: 'Notes and chords',
    forms: ['root', 'roots'],
    short: 'The note a chord is named after: the A in Am7. The bass usually plays it.',
    hear: { lensId: 'deep-house', lane: 'bass', role: 'bass', id: 'roots-two-bars' },
    see: ['rootless', 'chord'],
  },
  { id: 'third', name: '3rd', group: 'Notes and chords', forms: ['3rd', '3rds'], short: 'The note that makes a chord major or minor. Count letters from the root: A, B, C, so C is the 3rd of Am.', see: ['minor', 'seventh'] },
  { id: 'fifth', name: '5th', group: 'Notes and chords', forms: ['5th', '5ths'], short: 'The plainest note to add to the root: strong, and without much colour. E is the 5th of A.', see: ['root'] },
  {
    id: 'seventh',
    name: '7th',
    group: 'Notes and chords',
    forms: ['7th', '7ths'],
    short: 'One note more than a plain chord. It makes it softer and richer: Am becomes Am7.',
    more: 'With the bass, the 3rd and the 7th together are enough to know which chord it is. That’s why a pianist can leave out the rest.',
    see: ['third', 'ninth'],
  },
  {
    id: 'ninth',
    name: '9th, 11th, 13th',
    group: 'Notes and chords',
    forms: ['9th', '9ths', '11th', '13th', '13ths'],
    short: 'More colour on top of the 7th. The 9th is the note right above the root, an octave up.',
    more: 'Typical of deep house, jazz-funk and soul. More isn’t better: some of the biggest house records use plain three-note chords.',
    hear: { lensId: 'deep-house', lane: 'chords', role: 'vamps', id: 'slide-ninths' },
    see: ['seventh'],
  },
  {
    id: 'minor',
    name: 'Minor and major',
    group: 'Notes and chords',
    forms: ['minor', 'major'],
    short: 'The two main kinds of chord. Minor is often heard as darker, major as brighter. The difference is one note, by the smallest step.',
    more: 'An “m” in the name means minor: Am is minor, A is major. House often starts on a minor chord.',
    see: ['third', 'semitone'],
  },
  { id: 'key', name: 'Key', group: 'Notes and chords', short: 'The note that feels like home, and the notes that go with it. “A minor” means home is A, with the darker set of notes.', more: 'You don’t have to set one. House and techno often leave the key on purpose, when one chord shape is moved around.', see: ['parallel', 'home'] },
  { id: 'home', name: 'Home', group: 'Notes and chords', forms: ['home'], short: 'The chord where the music feels at rest. It’s home because you keep coming back to it, and not because of what’s in it.', see: ['two-five-one', 'key'] },
  {
    id: 'rootless',
    name: 'Rootless',
    group: 'Notes and chords',
    forms: ['rootless'],
    short: 'A chord without the note it’s named after. The bass plays that one, so the chord can leave room.',
    more: 'That’s why this app writes C E G B when you type Am9 in deep house. On its own it’s another chord. With an A in the bass it’s Am9.',
    see: ['root', 'voicing'],
  },
  { id: 'voicing', name: 'Voicing', group: 'Notes and chords', forms: ['voicing', 'voicings'], short: 'Which notes of a chord you play, and how high. The same Am7 can sound thick or airy.', see: ['rootless'] },
  {
    id: 'parallel',
    name: 'One shape, moved around',
    group: 'Notes and chords',
    forms: ['one shape', 'same shape', 'one minor 9th shape', 'same minor 7th shape', 'moved around', 'parallel'],
    short: 'Every chord is built exactly the same, only higher or lower. Some notes then fall outside the key. That isn’t a mistake, it’s a sound.',
    more: 'It comes from sampling: producers recorded one chord from a record and played it across the keyboard. You hear it in house, techno and rave. Jazz usually does the opposite, and moves every note as little as possible.',
    hear: { lensId: 'deep-house', lane: 'chords', role: 'vamps', id: 'slide-down' },
    see: ['stab', 'key'],
  },
  {
    id: 'two-five-one',
    name: 'Two–five–one',
    group: 'Notes and chords',
    forms: ['two–five–one', 'two–fives', 'two–five'],
    short: 'Three chords that go away, build tension and come home. The most used move in jazz: in C it’s Dm7, G7, Cmaj7.',
    more: 'The numbers are the steps of the scale the chords start on. In house it’s rare: most house loops don’t need to arrive anywhere.',
    hear: { lensId: 'jazzy-house', lane: 'chords', role: 'vamps', id: 'two-five-one' },
    see: ['home'],
  },
  { id: 'clash', name: 'Clash', group: 'Notes and chords', forms: ['clash', 'clashes'], short: 'A note that rubs against the chord under it. Sometimes wrong, and sometimes exactly what you want, especially when it’s short.', see: ['semitone'] },

  // ——— Playing ———
  {
    id: 'stab',
    name: 'Stab',
    group: 'Playing',
    forms: ['stab', 'stabs'],
    short: 'A chord so short that it works like a drum.',
    hear: { lensId: 'house', lane: 'chords', role: 'chords', id: 'offbeat' },
    see: ['threes', 'pad'],
  },
  { id: 'pad', name: 'Pad', group: 'Playing', forms: ['pad', 'pads', 'long chord', 'long chords'], short: 'The opposite of a stab: long, soft chords that lie underneath.', hear: { lensId: 'house', lane: 'chords', role: 'chords', id: 'held' }, see: ['stab'] },
  {
    id: 'push',
    name: 'Push',
    group: 'Playing',
    forms: ['push', 'pushed', 'comes in early', 'coming in', 'already on its chord', 'already on the next chord', 'already plays the next chord'],
    short: 'The next chord comes just before its bar starts. The strong beat is then empty, and everything leans forward.',
    more: 'House does it by a 16th or an 8th, jazz mostly by an 8th. Push every change and you no longer notice it.',
    hear: { lensId: 'garage-house', lane: 'chords', role: 'chords', id: 'push-end' },
    see: ['syncopation'],
  },
  { id: 'vamp', name: 'Vamp', group: 'Playing', forms: ['vamp', 'vamps', 'back and forth'], short: 'One or two chords that go round and round. Enough for a whole house track.', hear: { lensId: 'house', lane: 'chords', role: 'vamps', id: 'two-minor' }, see: ['loop'] },
  { id: 'riff', name: 'Riff', group: 'Playing', forms: ['riff', 'riffs'], short: 'A short tune or rhythm that keeps coming back, and that you remember the track by.' },
  {
    id: 'answer',
    name: 'Call and answer',
    group: 'Playing',
    forms: ['call and answer', 'answers', 'answer'],
    short: 'One part plays, and another fills the gap it leaves. It keeps parts from getting in each other’s way.',
    hear: { lensId: 'breakbeat', lane: 'chords', role: 'chords', id: 'after-three', notice: 'Put a bass note on beat 1 and let the chord reply.' },
  },
  {
    id: 'walking',
    name: 'Walking bass',
    group: 'Playing',
    forms: ['walking bass', 'four a bar'],
    short: 'A new bass note on every beat, always on its way to the next chord. The sound of swing and bebop.',
    see: ['ride', 'root'],
  },
  { id: 'skeleton', name: 'Skeleton', group: 'Playing', forms: ['skeleton'], short: 'A melody reduced to one long note per chord. A good start: it always fits, and you decorate it.', more: 'The notes are mostly the 3rd or the 7th of each chord. Jazz players call it a guide-tone line. Find it under Ideas in a lead lane.', see: ['third', 'seventh'] },

  // ——— In this app ———
  { id: 'lens', name: 'Lens', group: 'In this app', short: 'The genre you’re looking through. It decides which ideas you see first, and never changes your notes.' },
  { id: 'pattern', name: 'Pattern', group: 'In this app', short: 'What one lane plays, 1, 2 or 4 bars long. A lane can have several. Clone one before you try something, and you can always go back.', see: ['scene'] },
  { id: 'scene', name: 'Scene', group: 'In this app', short: 'Which pattern each lane plays at the same moment. Like a verse and a chorus: the same lanes, other patterns.', see: ['pattern'] },
];

export const WORD_BY_ID = new Map(WORDS.map((w) => [w.id, w]));
