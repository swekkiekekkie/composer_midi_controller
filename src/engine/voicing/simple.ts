/**
 * A placeholder voicing: root in the bass octave, chord tones stacked closely above it.
 * The real voicing engine (P5: lens texture, note count, voice leading) replaces this in M1.
 */

import { chordTones, type Chord } from '../theory/chord';
import { midiOf, pitchClassOf, type Midi } from '../theory/pitch';

export function simpleVoicing(chord: Chord): Midi[] {
  const bassNote = chord.bass ?? chord.root;
  const bass = midiOf({ letter: bassNote.letter, accidental: 0 }, 3) + bassNote.accidental;

  const upper: Midi[] = [];
  let floor = 60 - 1; // stack upward from around middle C
  for (const tone of chordTones(chord)) {
    let midi = 48 + pitchClassOf(tone);
    while (midi <= floor) midi += 12;
    upper.push(midi);
    floor = midi;
  }
  return [bass, ...upper];
}
