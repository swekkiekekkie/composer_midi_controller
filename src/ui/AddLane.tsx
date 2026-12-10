/**
 * "+ Add lane" (Flow 1). The function choices only appear when you click it (D21).
 */

import { useState } from 'react';
import { functionName } from '../engine/model/song';
import { LANE_FUNCTIONS } from '../engine/model/types';
import { getAppStore } from '../state/store';

export function AddLane() {
  const [open, setOpen] = useState(false);
  return (
    <div className="add-lane">
      {open ? (
        <div className="add-lane-choices" role="group" aria-label="Lane function">
          {LANE_FUNCTIONS.map((fn) => (
            <button
              key={fn}
              onClick={() => {
                getAppStore().getState().addLane(fn);
                setOpen(false);
              }}
            >
              {functionName(fn)}
            </button>
          ))}
          <button className="quiet" aria-label="Cancel" onClick={() => setOpen(false)}>
            ×
          </button>
        </div>
      ) : (
        <button onClick={() => setOpen(true)}>+ Add lane</button>
      )}
    </div>
  );
}
