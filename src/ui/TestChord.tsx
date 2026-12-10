import { useMemo, useState } from 'react';
import { playChord } from '../audio/previewSynth';
import { readChord } from '../engine/analysis/readings';
import { chordTones, formatChord, parseChordSymbol } from '../engine/theory/chord';
import { formatNote, mod12 } from '../engine/theory/pitch';
import { simpleVoicing } from '../engine/voicing/simple';

/**
 * A temporary M0 check: type a chord, hear it, and see how the engine reads its notes.
 * It goes away once real lanes exist (M1).
 */
export function TestChord() {
  const [symbol, setSymbol] = useState('Am9');
  const chord = useMemo(() => parseChordSymbol(symbol), [symbol]);
  const voicing = useMemo(() => (chord ? simpleVoicing(chord) : []), [chord]);
  const readings = useMemo(() => {
    if (voicing.length === 0) return [];
    return readChord({ pitchClasses: voicing.map(mod12), bass: mod12(voicing[0]!) }, 4);
  }, [voicing]);

  return (
    <section className="test-chord" aria-label="Test chord">
      <h2>Engine check</h2>
      <p className="muted">Temporary, until lanes exist. Type a chord symbol and play it.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (voicing.length) playChord(voicing);
        }}
      >
        <input
          aria-label="Chord symbol"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          spellCheck={false}
        />
        <button type="submit" disabled={!chord}>
          Play
        </button>
      </form>
      {chord ? (
        <dl>
          <dt>Chord</dt>
          <dd>{formatChord(chord)}</dd>
          <dt>Tones</dt>
          <dd>{chordTones(chord).map(formatNote).join(' ')}</dd>
          <dt>Readings of these notes</dt>
          <dd>{readings.map((r) => formatChord(r.chord)).join(', ')}</dd>
        </dl>
      ) : (
        <p className="muted">Not a chord symbol I know.</p>
      )}
    </section>
  );
}
