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
  group: 'Time' | 'Drums' | 'Notes and chords' | 'Playing' | 'Styles' | 'In this app';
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
    more: 'Many drum machines have sixteen buttons for exactly this. Much of the groove in house and techno happens in these small steps.',
    see: ['eighth', 'swing'],
  },
  {
    id: 'offbeat',
    name: 'Offbeat',
    group: 'Time',
    forms: ['offbeat', 'offbeats', 'between the beats', 'halfway between'],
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
    more: 'You hear it in most pop, rock, funk and house. In techno it’s optional: without it, the bar starts to roll instead of swaying.',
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
    more: 'House swings its 16ths, jazz its 8ths. You choose which next to the swing slider. With 16ths, only the small steps in between move. A beat with nothing but the basic kicks, claps and offbeat hats then sounds the same however far you turn it: you hear swing in the quiet hits. Early Chicago house has hardly any, garage a lot.',
    hear: { lensId: 'garage-house', lane: 'drums', role: 'grooves', id: 'jersey', notice: 'Turn the swing from 0 to about 45 and listen to the rim.' },
    see: ['sixteenth', 'ghost'],
  },
  {
    id: 'threes',
    name: 'Groups of three',
    group: 'Time',
    forms: ['every three 16ths', 'three 16ths', 'in threes', 'threes'],
    short: 'A hit every three 16ths. A bar has sixteen, which three doesn’t fit into, so it slides against the beat until it has to catch up.',
    more: 'You’ll find it in many places: in house stabs, in the echoes of dub techno, in rave piano and in funk bass.',
    hear: { lensId: 'house', lane: 'chords', role: 'chords', id: 'threes', notice: 'The last two are closer together: that’s the catching up.' },
    see: ['syncopation', 'stab'],
  },
  { id: 'straight', name: 'Straight', group: 'Time', forms: ['nearly straight', 'straight 8ths'], short: 'The opposite of swung: all the small steps are equally long.', see: ['swing'] },
  { id: 'bar-line', name: 'Bar line', group: 'Time', forms: ['bar line'], short: 'The line where one bar ends and the next one starts. “Just before the bar line” is the very end of the bar.', see: ['bar', 'push'] },
  { id: 'bpm', name: 'Bpm', group: 'Time', forms: ['bpm'], short: 'Beats per minute: the speed. House is usually 115 to 130.' },
  { id: 'groove', name: 'Groove', group: 'Time', short: 'How the hits together make you want to move: which ones, how loud, and how late.', see: ['swing', 'ghost'] },
  { id: 'loop', name: 'Loop', group: 'Time', forms: ['loop', 'loops'], short: 'A few bars that repeat. Most dance music is made of loops that come in, go out and change slowly.', see: ['vamp', 'fill'] },

  // ——— Drums ———
  { id: 'kick', name: 'Kick', group: 'Drums', short: 'The lowest drum: the thump.', see: ['four-floor'] },
  { id: 'snare', name: 'Snare', group: 'Drums', short: 'The sharp crack, usually on beats 2 and 4.', see: ['backbeat', 'clap', 'ghost'] },
  { id: 'clap', name: 'Clap', group: 'Drums', short: 'The sound of hands clapping, usually made by a machine. It does the snare’s job in a lot of house, often together with it.', see: ['backbeat'] },
  { id: 'hat', name: 'Hi-hat', group: 'Drums', forms: ['hi-hat', 'hats'], short: 'Two small cymbals on a stand. Closed they go “tick”, open “tsss”. “Hat” for short.', see: ['closed-hat', 'open-hat'] },
  { id: 'closed-hat', name: 'Closed hat', group: 'Drums', forms: ['closed hat', 'closed hats'], short: 'Two small cymbals held shut: a short “tick”.', see: ['open-hat'] },
  { id: 'open-hat', name: 'Open hat', group: 'Drums', forms: ['open hat', 'open hats'], short: 'The same two cymbals let go: a longer “tsss”. In house it plays between the beats.', see: ['closed-hat', 'offbeat'] },
  { id: 'rim', name: 'Rim', group: 'Drums', forms: ['rim'], short: 'The stick on the edge of the snare: a dry “tock”. Often the part that goes against the beat.', hear: { lensId: 'house', lane: 'drums', role: 'rows:rim', id: 'crossing' } },
  {
    id: 'ride',
    name: 'Ride',
    group: 'Drums',
    forms: ['ride'],
    short: 'A big cymbal that rings: “ding”.',
    more: 'In jazz it keeps the time, and the kick is so soft that you hardly hear it. In house and techno it’s an extra layer that makes a part sound bigger.',
    hear: { lensId: 'breakbeat', lane: 'drums', role: 'grooves', id: 'amen-two', notice: 'The ride plays where you’d expect a hat.' },
  },
  { id: 'crash', name: 'Crash', group: 'Drums', forms: ['crash'], short: 'A big, loud cymbal, usually hit once to mark a new part.', see: ['ride'] },
  { id: 'shaker', name: 'Shaker', group: 'Drums', forms: ['shaker'], short: 'A small box or egg with grains in it: a soft “sh-sh-sh”, often on every 16th.' },
  { id: 'tambourine', name: 'Tambourine', group: 'Drums', forms: ['tambourine'], short: 'A ring with small metal discs: a bright jingle.' },
  { id: 'accent', name: 'Accent', group: 'Drums', forms: ['accented', 'accent'], short: 'A hit that’s clearly louder than the rest.', see: ['ghost'] },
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
    more: 'DJs repeated those bars, and producers cut them up. The same few records are under thousands of hip-hop, rave and drum and bass tracks.',
    hear: { lensId: 'breakbeat', lane: 'drums', role: 'grooves', id: 'amen', notice: 'Needs a pattern of four bars.' },
    see: ['ghost', 'four-floor'],
  },

  // ——— Notes and chords ———
  { id: 'semitone', name: 'Semitone', group: 'Notes and chords', forms: ['semitone', 'semitones', 'half step', 'whole tone'], short: 'The smallest step there is: to the very next key on a piano, black or white. Two of them make a whole tone.', see: ['octave'] },
  { id: 'octave', name: 'Octave', group: 'Notes and chords', forms: ['octave', 'octaves'], short: 'The same note, higher or lower. From one C to the next C.', hear: { lensId: 'house', lane: 'bass', role: 'bass', id: 'octaves' } },
  {
    id: 'chord',
    name: 'Chord',
    group: 'Notes and chords',
    short: 'Three or more notes that belong together. Its name says how it’s built: the note it starts from, then what kind it is.',
    more: 'Am is A with “m” for minor. The numbers are extra notes: Am7 and Am9 are still an A minor chord, with more colour.',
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
  { id: 'third', name: '3rd', group: 'Notes and chords', forms: ['3rd', '3rds', 'major 3rd', 'minor 3rd'], short: 'The note that makes a chord major or minor. Count letters, with the root as 1: A, B, C. So the 3rd of Am is C. In A major it’s C♯, one semitone higher.', see: ['minor', 'seventh'] },
  { id: 'fifth', name: '5th', group: 'Notes and chords', forms: ['5th', '5ths'], short: 'The plainest note to add to the root: strong, and without much colour. Count letters with the root as 1: A, B, C, D, E, so E is the 5th of A.', see: ['root'] },
  {
    id: 'seventh',
    name: '7th',
    group: 'Notes and chords',
    forms: ['7th', '7ths', 'major 7th'],
    short: 'A fourth note on top of a plain chord. Count letters from the root as 1: A, B, C, D, E, F, G, so G is the 7th of Am7. It adds colour. In Am7 that sounds soft, in G7 it often sounds like it wants to move on.',
    more: 'There are two kinds. The 7th of Am7 and G7 is two semitones below the next root. The one in Cmaj7, the “major 7th”, is only one below. With the bass, the 3rd and the 7th together are usually enough to know which chord it is. That’s why a pianist can leave out the rest.',
    see: ['third', 'ninth'],
  },
  {
    id: 'ninth',
    name: '9th, 11th, 13th',
    group: 'Notes and chords',
    forms: ['9th', '9ths', '11th', '13th', '13ths'],
    short: 'More colour on top of the 7th. The 9th is the next letter after the root, played higher up: B in Am9. In a normal 9th that’s two semitones above the root, plus an octave.',
    more: 'Typical of deep house, jazz-funk and soul. A ♭ in front means a semitone lower, a ♯ a semitone higher. More isn’t better: some of the biggest house records use plain three-note chords.',
    hear: { lensId: 'deep-house', lane: 'chords', role: 'vamps', id: 'slide-ninths', notice: 'Put a bass on the roots, A, D and E. Without it these are other chords.' },
    see: ['seventh'],
  },
  {
    id: 'minor',
    name: 'Minor and major',
    group: 'Notes and chords',
    forms: ['minor', 'major'],
    short: 'The two main kinds of chord. Minor is often heard as darker, major as brighter. The difference is one note, by the smallest step.',
    more: 'An “m” in the name means minor: Am is minor, A is major. “maj7” says which 7th it has: Cmaj7 is a major chord with a major 7th. Keys are called minor or major too, after the chord that’s home. House often starts on a minor chord.',
    see: ['third', 'semitone'],
  },
  {
    id: 'plain-chord',
    name: 'Plain chord',
    group: 'Notes and chords',
    forms: ['plain chord', 'plain chords', 'plain minor', 'triad'],
    short: 'A chord of three notes: the root, the 3rd and the 5th. Musicians call it a triad.',
    see: ['chord', 'seventh'],
  },
  { id: 'sus', name: 'Suspended (sus)', group: 'Notes and chords', forms: ['suspended'], short: 'A chord with another note in place of its 3rd, usually the 4th. It’s neither minor nor major, and sounds open, as if it’s waiting.', see: ['third'] },
  {
    id: 'fourth',
    name: 'The fourth, the fifth',
    group: 'Notes and chords',
    forms: ['the fourth', 'the fifth', 'a fourth higher'],
    short: 'Chords named by counting from home. In A minor: A, B, C, D, so the chord on D is the fourth. The one on E is the fifth.',
    see: ['home', 'two-five-one'],
  },
  { id: 'key', name: 'Key', group: 'Notes and chords', short: 'The note the music comes back to, and the set of seven notes that goes with it. In A minor that’s A, with the notes A B C D E F G.', more: 'You don’t have to set one. House and techno leave the key on purpose when one chord shape is moved around.', see: ['parallel', 'home'] },
  { id: 'home', name: 'Home', group: 'Notes and chords', forms: ['home'], short: 'The chord where the music feels at rest. It’s home because you keep coming back to it, and not because of what’s in it.', see: ['two-five-one', 'key'] },
  {
    id: 'rootless',
    name: 'Rootless',
    group: 'Notes and chords',
    forms: ['rootless'],
    short: 'A chord without the note it’s named after. The bass plays that one, so the chord can leave room.',
    more: 'That’s why this app writes C E G B when you type Am9 in deep house. On its own that’s Cmaj7. With an A in the bass it’s Am9.',
    see: ['root', 'voicing'],
  },
  { id: 'voicing', name: 'Voicing', group: 'Notes and chords', forms: ['voicing', 'voicings'], short: 'Which notes of a chord you play, and how high. The same Am7 can sound thick or airy.', see: ['rootless'] },
  {
    id: 'parallel',
    name: 'One shape, moved around',
    group: 'Notes and chords',
    forms: ['one shape', 'same shape', 'one minor 9th shape', 'same minor shape', 'one minor shape', 'same minor 7th shape', 'moved around', 'parallel'],
    short: 'Every chord is built exactly the same, only higher or lower. Notes can then fall outside the key. That isn’t a mistake, it’s a sound.',
    more: 'It comes from machines: producers recorded one chord from a record and played it across the keyboard, or used a synth that can remember a chord. You hear it in house, techno and rave. Jazz usually does the opposite, and moves every note as little as possible.',
    hear: { lensId: 'deep-house', lane: 'chords', role: 'vamps', id: 'slide-outside' },
    see: ['stab', 'key'],
  },
  {
    id: 'two-five-one',
    name: 'Two–five–one',
    group: 'Notes and chords',
    forms: ['two–five–one', 'two–fives', 'two–five'],
    short: 'Three chords that go away, build tension and come home. The most used move in jazz: in C it’s Dm7, G7, Cmaj7.',
    more: 'The numbers count from the home note: in C, C is 1, D is 2 and G is 5. In house it’s rare: most house loops don’t need to arrive anywhere.',
    hear: { lensId: 'jazzy-house', lane: 'chords', role: 'vamps', id: 'two-five-one', notice: 'With a minor key set you won’t see it: clear the key first.' },
    see: ['home'],
  },
  {
    id: 'pulling',
    name: 'A chord that pulls',
    group: 'Notes and chords',
    forms: ['chord that pulls', 'chords that pull', 'secondary dominant', 'dominant'],
    short: 'A major chord with a low 7th, like G7. It wants to go to the chord a fifth lower: G7 to C.',
    more: 'Two notes in it make it restless, the 3rd and the 7th. Musicians call it a dominant. Put one in front of a chord that isn’t home, and it’s a secondary dominant.',
    see: ['seventh', 'home', 'tritone-sub', 'two-five-one'],
  },
  {
    id: 'tritone-sub',
    name: 'Tritone substitution',
    group: 'Notes and chords',
    forms: ['tritone substitution'],
    short: 'D♭7 in the place of G7, on the way to C. The bass slides down a semitone instead of dropping a fifth.',
    more: 'It works because the two chords share the two notes that pull. A tritone is the distance between their roots: six semitones, half an octave. In Ideas it’s called “Slide instead”.',
    see: ['pulling', 'semitone'],
  },
  { id: 'backdoor', name: 'Backdoor', group: 'Notes and chords', forms: ['the backdoor'], short: 'Coming home from a whole tone below: B♭7 to C, often with Fm7 before it. Softer than G7 to C.', more: 'In Ideas it’s called “Side door”.', see: ['pulling', 'home'] },
  { id: 'scale', name: 'Scale', group: 'Notes and chords', forms: ['scale'], short: 'The seven notes a key uses, in a row. In C major those are the white keys of a piano.', see: ['key'] },
  { id: 'fourths', name: 'Stacked in fourths', group: 'Notes and chords', forms: ['stacked in fourths', 'in fourths', 'fourths'], short: 'A chord with five semitones between its notes, like D G C. Most chords have three or four between them. It sounds open, and not clearly happy or sad.', see: ['voicing'] },
  { id: 'pedal', name: 'Pedal', group: 'Notes and chords', forms: ['a pedal'], short: 'One low note that stays while the chords above it change. Named after the foot pedals of an organ.', see: ['root'] },
  { id: 'clash', name: 'Clash', group: 'Notes and chords', forms: ['clash', 'clashes', 'rubs against'], short: 'A note that rubs against the chord under it. Sometimes wrong, and sometimes exactly what you want, especially when it’s short.', see: ['semitone'] },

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
  { id: 'pad', name: 'Pad', group: 'Playing', forms: ['pad', 'pads', 'long chord', 'long chords'], short: 'The opposite of a stab: long, usually soft chords that lie underneath.', hear: { lensId: 'house', lane: 'chords', role: 'chords', id: 'held', notice: 'Choose the Strings and pads sound for this lane, under Sound.' }, see: ['stab'] },
  {
    id: 'push',
    name: 'Push',
    group: 'Playing',
    forms: ['push', 'pushed', 'comes in early', 'coming in just before', 'come in early', 'already on its chord', 'already on the next chord', 'already plays the next chord'],
    short: 'The next chord comes just before the beat where you expect it, often just before a new bar. Often that beat itself then stays empty, and the music pulls forward.',
    more: 'House does it by a 16th or an 8th, jazz mostly by an 8th. Push every change and you no longer notice it.',
    hear: { lensId: 'garage-house', lane: 'chords', role: 'chords', id: 'two-bar-push', notice: 'Two bars long. No chord on beat 1: the next one has already come.' },
    see: ['syncopation'],
  },
  { id: 'pickup', name: 'Pickup', group: 'Playing', forms: ['pickup'], short: 'One or a few notes just before a strong beat, that lead into it.', see: ['push'] },
  { id: 'sampling', name: 'Sampling', group: 'Playing', forms: ['sampled', 'sampling'], short: 'Recording a bit of an existing record and playing it as your own instrument.', see: ['parallel', 'break'] },
  { id: 'filter', name: 'Filter', group: 'Playing', forms: ['filter'], short: 'A knob that takes away high or low parts of a sound. Opening it slowly makes the sound brighter. It’s on your instrument, and not in this app.' },
  { id: 'vamp', name: 'Vamp', group: 'Playing', forms: ['vamp', 'vamps', 'back and forth'], short: 'One or two chords that go round and round. That can be enough for a whole house track.', hear: { lensId: 'house', lane: 'chords', role: 'vamps', id: 'two-minor' }, see: ['loop'] },
  { id: 'riff', name: 'Riff', group: 'Playing', forms: ['riff', 'riffs'], short: 'A short tune or rhythm that keeps coming back, and that you remember the track by.' },
  {
    id: 'answer',
    name: 'Call and answer',
    group: 'Playing',
    forms: ['call and answer', 'answers', 'answer'],
    short: 'One part plays, and another plays in the gap it leaves. One part can also answer itself, a bar later. It keeps parts out of each other’s way.',
    hear: { lensId: 'breakbeat', lane: 'chords', role: 'chords', id: 'after-three', notice: 'Put a bass note on beat 1 and let the chord reply.' },
  },
  {
    id: 'walking',
    name: 'Walking bass',
    group: 'Playing',
    forms: ['walking bass'],
    short: 'A new bass note on every beat, always on its way to the next chord. The usual bass in jazz from the 1930s to the 1950s.',
    see: ['ride', 'root'],
  },
  { id: 'passing', name: 'Passing tone', group: 'Playing', forms: ['passing tones', 'passing tone'], short: 'A short note that fills the gap between two others. It’s on its way, so it doesn’t have to fit the chord.', see: ['scale', 'clash'] },
  { id: 'enclosure', name: 'Enclosure', group: 'Playing', forms: ['enclosure'], short: 'Circling a note before you play it: the one above, the one below, and then the note itself.', more: 'It’s typical of bebop. In Ideas it’s called “Circle in”.', see: ['bebop', 'passing'] },
  { id: 'suspension', name: 'Suspension', group: 'Playing', forms: ['suspension'], short: 'A note that stays when the chord changes, rubs for a moment, and then falls a step to a note that fits.', see: ['sus', 'clash'] },
  { id: 'arpeggio', name: 'Broken chord (arpeggio)', group: 'Playing', forms: ['arpeggio', 'broken chords', 'broken chord'], short: 'The notes of a chord one after the other instead of together.', see: ['chord'] },
  { id: 'turnaround', name: 'Turnaround', group: 'Playing', forms: ['turnaround'], short: 'A few quick chords at the end of a loop that lead back to its beginning.', see: ['loop', 'two-five-one'] },
  { id: 'skeleton', name: 'Skeleton', group: 'Playing', forms: ['skeleton'], short: 'A melody reduced to one long note per chord. A good start: it always fits, and you decorate it.', more: 'The notes are mostly the 3rd or the 7th of each chord. Jazz players call it a guide-tone line. Find it under Ideas in a lead lane.', see: ['third', 'seventh'] },

  // ——— Styles ———
  { id: 'bebop', name: 'Bebop', group: 'Styles', forms: ['bebop'], short: 'Fast jazz from the 1940s, with busy chords and long solos.' },
  { id: 'modal', name: 'Modal jazz', group: 'Styles', forms: ['modal jazz'], short: 'Jazz from the late 1950s on, with few chords that each stay for a long time.' },
  { id: 'jazz-funk', name: 'Jazz-funk', group: 'Styles', forms: ['jazz-funk'], short: 'Jazz players over a funk beat, from the 1970s.' },
  { id: 'ukg', name: 'UK garage and 2-step', group: 'Styles', forms: ['uk garage', '2-step'], short: 'UK garage: faster English music that grew out of American garage, from the 1990s. In 2-step, one kind of it, the kick skips beats.' },

  // ——— In this app ———
  { id: 'genre', name: 'Genre', group: 'In this app', forms: ['genre'], short: 'The kind of music you’re making, picked in the top bar. It decides which ideas and sounds you see first, and never changes your notes.' },
  { id: 'pattern', name: 'Pattern', group: 'In this app', short: 'What one lane plays, 1, 2 or 4 bars long. A lane can have several. Clone one before you try something, and you can always go back.', see: ['scene'] },
  { id: 'scene', name: 'Scene', group: 'In this app', short: 'Which pattern each lane plays at the same moment. Like a verse and a chorus: the same lanes, other patterns.', see: ['pattern'] },

  // ——— Drum and bass ———
  {
    id: 'two-step',
    name: 'Two-step',
    group: 'Drums',
    forms: ['two-step'],
    short: 'The standard drum and bass beat: a kick on 1, a snare on 2 and 4, and a second kick half a beat after beat 3.',
    more: 'Not the same as UK garage’s 2-step, which is a genre at about 130. They do share this kick and snare.',
    hear: { lensId: 'drum-and-bass', lane: 'drums', role: 'grooves', id: 'two-step' },
    see: ['backbeat', 'ukg'],
  },
  {
    id: 'halftime',
    name: 'Halftime',
    group: 'Drums',
    forms: ['halftime'],
    short: 'The same tempo, but one snare a bar, on beat 3 instead of on 2 and 4. It feels half as fast.',
    hear: { lensId: 'drum-and-bass', lane: 'drums', role: 'grooves', id: 'halftime' },
    see: ['backbeat'],
  },
  {
    id: 'rollers',
    name: 'Rollers',
    group: 'Styles',
    forms: ['rollers', 'roller'],
    short: 'Drum and bass with a beat that isn’t too broken and a bass of long notes, repeating for many bars. Producers call it a groove, not a style.',
    hear: { lensId: 'drum-and-bass', lane: 'bass', role: 'bass', id: 'roller' },
    see: ['sub', 'reese'],
  },
  {
    id: 'liquid',
    name: 'Liquid',
    group: 'Styles',
    forms: ['liquid'],
    short: 'The smoothest drum and bass: soft electric piano or pads, jazzy minor chords and soul. Named in 2000.',
    hear: { lensId: 'drum-and-bass', lane: 'chords', role: 'vamps', id: 'liquid' },
    see: ['ninth', 'seventh'],
  },
  {
    id: 'jungle',
    name: 'Jungle',
    group: 'Styles',
    short: 'The UK music, about 1992 to 1995, that drum and bass grew from: funk breaks cut up and played fast, with a deep reggae bass. It’s coming back now.',
    see: ['break', 'reese'],
  },
  {
    id: 'sub',
    name: 'Sub bass',
    group: 'Notes and chords',
    forms: ['sub bass', 'sub'],
    short: 'A bass so deep and pure that you feel it more than hear it. It plays long, simple notes.',
    see: ['reese'],
  },
  {
    id: 'reese',
    name: 'Reese',
    group: 'Notes and chords',
    forms: ['reese'],
    short: 'A bass made of two saw waves slightly out of tune, so they beat against each other. A held note keeps moving by itself. Named after a 1988 record by Kevin Saunderson.',
    see: ['sub'],
  },

  // ——— Hardgroove, tribal techno, schranz (D68) ———
  {
    id: 'tom',
    name: 'Tom',
    group: 'Drums',
    forms: ['tom', 'toms'],
    short: 'A drum without the rattle of a snare, tuned low, middle or high. A few in a row make a roll or a fill.',
    hear: { lensId: 'hardgroove', lane: 'drums', role: 'grooves', id: 'rolling-toms', notice: 'Three toms fill every gap the kick leaves.' },
    see: ['fill', 'tribal'],
  },
  {
    id: 'conga',
    name: 'Conga',
    group: 'Drums',
    forms: ['conga', 'congas'],
    short: 'A tall Latin hand drum, played in pairs, high and low. Its open hits ring; muted ones are short.',
    hear: { lensId: 'hardgroove', lane: 'drums', role: 'grooves', id: 'gallop' },
    see: ['bongo'],
  },
  { id: 'bongo', name: 'Bongo', group: 'Drums', forms: ['bongo', 'bongos'], short: 'Two small hand drums joined together, high and higher. Brighter and shorter than congas.', see: ['conga'] },
  { id: 'cowbell', name: 'Cowbell', group: 'Drums', forms: ['cowbell'], short: 'A small metal bell hit with a stick: a dry, hollow “tonk”. In dance music it’s used sparingly, as an accent.' },
  {
    id: 'distortion',
    name: 'Distortion',
    group: 'Playing',
    forms: ['distortion', 'distorted', 'overdrive', 'overdriven'],
    short: 'Pushing a sound so hard that it breaks up and gets rough and dirty. It’s sound, not notes: in the app, a lane’s Warmth and Grit come closest.',
    see: ['schranz'],
  },
  {
    id: 'hardgroove',
    name: 'Hardgroove',
    group: 'Styles',
    forms: ['hardgroove'],
    short: 'Techno from mid-1990s London, named by Ben Sims: a hard kick, a loose open hat, and layers of swung percussion, built like a DJ’s loop.',
    hear: { lensId: 'hardgroove', lane: 'drums', role: 'grooves', id: 'swung-shaker', notice: 'Turn up the swing and listen to the shaker.' },
    see: ['tribal', 'schranz', 'loop'],
  },
  {
    id: 'tribal',
    name: 'Tribal techno',
    group: 'Styles',
    forms: ['tribal techno', 'tribal'],
    short: 'Techno from the 1990s led by percussion: toms and hand drums rolling between the kicks. The name is disputed; it’s used here as the historical one.',
    hear: { lensId: 'hardgroove', lane: 'drums', role: 'grooves', id: 'tom-bed' },
    see: ['tom', 'hardgroove'],
  },
  {
    id: 'schranz',
    name: 'Schranz',
    group: 'Styles',
    forms: ['schranz'],
    short: 'German hard techno from Frankfurt, late 1990s, named by Chris Liebing: a distorted kick and a distorted percussion loop, fast and straight. Nearly all of it is sound.',
    hear: { lensId: 'schranz', lane: 'drums', role: 'grooves', id: 'schranz-frame', notice: 'The notes are plain; the lane’s driven, gritty sound does the rest.' },
    see: ['distortion', 'hardgroove'],
  },
];

export const WORD_BY_ID = new Map(WORDS.map((w) => [w.id, w]));
