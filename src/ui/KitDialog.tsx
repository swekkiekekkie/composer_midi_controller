/**
 * Choosing a drum row's sound on the OP-XY (FR-K4, FR-K5, D55): its keyboard, two octaves from F3
 * to E5, laid out like the device. Click a key to hear it on the OP-XY, on the lane's track, and to
 * use it for the row; try as many as you like, the last one counts. Rows already mapped show as
 * outline icons on their keys. For "Map kit" it goes through the rows one after another.
 */

import { DRUM_ROWS, DRUM_ROW_BY_PITCH } from '../engine/lenses/drums';
import { mappedNote, noteName } from '../engine/model/kitMap';
import type { Lane } from '../engine/model/types';
import type { Midi } from '../engine/theory/pitch';
import { useApp } from '../state/store';
import { DrumIcon } from './DrumIcon';
import { clickKey, nextRow, stopMapping, unmapCurrent, useMapping } from './kitMapping';

/** The OP-XY's keyboard: F3 to E5. */
const LOW = 53;
/** One octave from F, in the device's two rows. Widths in half keys: the lower keys are square. */
const UPPER = [
  { offset: 1, span: 3 }, // F♯
  { offset: 3, span: 2 }, // G♯
  { offset: 5, span: 3 }, // A♯
  { offset: 8, span: 3 }, // C♯
  { offset: 10, span: 3 }, // D♯
];
const LOWER = [0, 2, 4, 6, 7, 9, 11]; // F G A B C D E

function Keyboard({ lane, current }: { lane: Lane; current: Midi }) {
  // Which rows sit on which key.
  const onKey = new Map<Midi, { id: string; label: string; pitch: Midi }[]>();
  for (const row of DRUM_ROWS) {
    const note = mappedNote(lane, row.pitch);
    if (note !== undefined) onKey.set(note, [...(onKey.get(note) ?? []), row]);
  }
  const chosen = mappedNote(lane, current);

  const key = (note: Midi, column: number, span: number, upper: boolean) => {
    const rows = onKey.get(note) ?? [];
    const label = [noteName(note), ...rows.map((r) => r.label)].join(', ');
    return (
      <button
        key={note}
        type="button"
        className={`opxy-key${upper && span === 3 ? ' wide' : ''}${note === chosen ? ' chosen' : ''}`}
        style={{ gridColumn: `${column + 1} / span ${span}` }}
        aria-label={label}
        aria-pressed={note === chosen}
        title={label}
        onClick={() => clickKey(note)}
      >
        {rows.map((r) => (
          <DrumIcon key={r.id} row={r.id} label={r.label} size={rows.length > 1 ? 14 : 18} />
        ))}
      </button>
    );
  };

  return (
    <div className="opxy-keyboard" role="group" aria-label="OP-XY keys">
      <div className="opxy-row">{[0, 1].flatMap((octave) => UPPER.map((k, i) => key(LOW + octave * 12 + k.offset, octave * 14 + [0, 3, 5, 8, 11][i]!, k.span, true)))}</div>
      <div className="opxy-row">{[0, 1].flatMap((octave) => LOWER.map((offset, i) => key(LOW + octave * 12 + offset, octave * 14 + i * 2, 2, false)))}</div>
    </div>
  );
}

export function KitDialog() {
  const laneId = useMapping((s) => s.laneId);
  const rows = useMapping((s) => s.rows);
  const kit = useMapping((s) => s.kit);
  const total = useMapping((s) => s.total);
  const lane = useApp((s) => s.song.lanes.find((l) => l.id === laneId));
  const current = rows[0];
  if (!lane || current === undefined) return null;
  const row = DRUM_ROW_BY_PITCH.get(current);
  const label = row?.label ?? String(current);
  const note = mappedNote(lane, current);

  return (
    <div className="dialog-backdrop">
      <div className="dialog kit-dialog" role="dialog" aria-label={`Sound for ${label} on the OP-XY`}>
        <div className="dialog-head">
          <h2>
            {row && <DrumIcon row={row.id} label={label} />} {label} on the OP-XY
          </h2>
          <button className="quiet" aria-label="Close" onClick={stopMapping}>
            ×
          </button>
        </div>
        <p className="kit-text">
          Click a key to hear it on the OP-XY, on track {lane.channel}, and use it for {label}. Try as many as you like.
          {note !== undefined ? ` Now: ${noteName(note)}.` : ` Until you pick one, ${label} doesn’t play on the OP-XY.`}
        </p>
        <Keyboard lane={lane} current={current} />
        <div className="kit-actions">
          {kit && (
            <span className="kit-count">
              {total - rows.length + 1} of {total}
            </span>
          )}
          {note !== undefined && (
            <button className="quiet" onClick={unmapCurrent}>
              Unmap
            </button>
          )}
          {kit && rows.length > 1 && <button onClick={nextRow}>{note === undefined ? 'Skip' : 'Next'}</button>}
          <button className="kit-done" onClick={stopMapping}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
