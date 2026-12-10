/**
 * The analysed chords lane (D17, FR-A1–A3, 07): on top when Analysis is switched on (D37), showing what all sounding lanes
 * add up to, one block per span. The most likely reading is the big name; up to two
 * alternatives follow in small text, since ambiguity is normal (A1).
 *
 * Click a block to select its span and edit it through the action bar (Flow 4). The header has
 * the switch for note colours (FR-A6).
 */

import { formatChord } from '../engine/theory/chord';
import { formatPosition } from '../engine/model/time';
import { useHarmony } from '../state/harmony';
import { getAppStore, useApp } from '../state/store';
import { tickToX, useCycle, usePlayhead, useWidth } from './grid';

export function AnalysedHeader() {
  const showFit = useApp((s) => s.showFit);
  return (
    <div className="lane-header">
      <div className="lane-title">
        <span className="lane-name">Analysed chords</span>
        <button
          className={`fit-toggle${showFit ? ' on' : ''}`}
          aria-pressed={showFit}
          aria-label="Colour notes by fit"
          title="Colour notes by how they fit the chords: chord tone, colour tone, clash"
          onClick={() => getAppStore().getState().setShowFit(!showFit)}
        >
          Colours
        </button>
      </div>
    </div>
  );
}

export function AnalysedStrip() {
  const spans = useHarmony();
  const cycle = useCycle();
  const selection = useApp((s) => s.selection);
  const playhead = usePlayhead();
  const [ref, width] = useWidth<HTMLDivElement>();
  const selected = selection?.kind === 'analysis' ? selection : null;

  return (
    <div className="analysed-strip" ref={ref}>
      {width > 0 &&
        spans.map((span) => {
          const [top, ...alternatives] = span.readings;
          const left = tickToX(span.start, width, cycle);
          const w = tickToX(span.end - span.start, width, cycle);
          const isSelected = selected?.start === span.start && selected.end === span.end;
          const name = top ? formatChord(top.chord) : '';
          return (
            <button
              key={span.start}
              className={`analysed-span${isSelected ? ' selected' : ''}${top ? '' : ' empty'}`}
              style={{ left, width: w }}
              aria-label={`Analysed chord at ${formatPosition(span.start)}: ${name || 'none'}`}
              title={alternatives.length ? `Also: ${alternatives.map((r) => formatChord(r.chord)).join(', ')}` : undefined}
              onClick={() => getAppStore().getState().select({ kind: 'analysis', start: span.start, end: span.end })}
            >
              <span className="analysed-name">{name || '–'}</span>
              {alternatives.length > 0 && w > 70 && (
                <span className="analysed-alt">or {alternatives.slice(0, 2).map((r) => formatChord(r.chord)).join(', ')}</span>
              )}
            </button>
          );
        })}
      {playhead !== null && width > 0 && <div className="analysed-playhead" style={{ left: tickToX(playhead, width, cycle) }} />}
    </div>
  );
}
