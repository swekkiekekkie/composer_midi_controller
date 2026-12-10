import { describe, expect, it } from 'vitest';
import { DEFAULT_TEXTURE, getLens, type Texture } from '../lenses/lenses';
import { parseChordSymbol } from '../theory/chord';
import { mod12 } from '../theory/pitch';
import { movement, voiceChord } from './voicing';

const chord = (s: string) => parseChordSymbol(s)!;
const names = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const spell = (notes: number[]) => notes.map((m) => names[mod12(m)]).join(' ');

describe('voicing', () => {
  it('voices Am9 in deep house as the rootless C E G B (S1)', () => {
    const notes = voiceChord(chord('Am9'), { texture: getLens('deep-house').texture });
    expect(notes).toEqual([60, 64, 67, 71]);
  });

  it('drops the fifth first to keep three notes (H8: Cmaj7 as C E B)', () => {
    const three: Texture = { ...DEFAULT_TEXTURE, noteCount: 3 };
    const notes = voiceChord(chord('Cmaj7'), { texture: three });
    expect(new Set(spell(notes).split(' '))).toEqual(new Set(['C', 'E', 'B']));
  });

  it('keeps all notes of a triad in a four-note texture', () => {
    expect(voiceChord(chord('C'), { texture: DEFAULT_TEXTURE })).toHaveLength(3);
  });

  it('stays inside the texture range', () => {
    const texture = getLens('techno').texture;
    for (const s of ['Fm7', 'Cm', 'G7', 'B♭maj7', 'E♭']) {
      for (const m of voiceChord(chord(s), { texture })) {
        expect(m).toBeGreaterThanOrEqual(texture.low);
        expect(m).toBeLessThanOrEqual(texture.high);
      }
    }
  });

  it('moves little from the previous chord (Dm7 to G7)', () => {
    const texture = DEFAULT_TEXTURE;
    const dm7 = voiceChord(chord('Dm7'), { texture });
    const g7 = voiceChord(chord('G7'), { texture, previous: dm7 });
    // Dm7 and G7 share F and D-ish neighbours; good voice leading moves a few semitones in total.
    expect(movement(dm7, g7)).toBeLessThanOrEqual(5);
  });

  it('puts a slash bass below the voicing', () => {
    const notes = voiceChord(chord('C/G'), { texture: DEFAULT_TEXTURE });
    expect(mod12(notes[0]!)).toBe(7);
    expect(notes[0]!).toBeLessThan(notes[1]!);
  });
});
