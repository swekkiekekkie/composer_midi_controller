/**
 * A lane's patterns as small numbered buttons (FR-P1). The lit one is what the lane plays in the
 * edited scene (muted or not: a muted lane keeps its pattern, so you can choose it before unmuting).
 * One that comes in at the end of the loop blinks until then.
 */

import type { Id, Lane } from '../engine/model/types';

export function PatternPicker({ lane, playing, waiting, label, compact, onPick }: {
  lane: Lane;
  /** The pattern it plays. */
  playing: Id;
  waiting: boolean;
  label: string;
  /** The small version for lanes you are not editing. */
  compact?: boolean;
  onPick: (patternId: Id) => void;
}) {
  return (
    <div className={`pattern-picker${compact ? ' compact' : ''}`} role="group" aria-label={label}>
      {lane.patterns.map((p) => {
        const on = p.id === playing;
        return (
          <button
            key={p.id}
            className={`pattern${on ? ' on' : ''}${on && waiting ? ' waiting' : ''}`}
            aria-pressed={on}
            aria-label={`${lane.name} pattern ${p.name}`}
            title={on && waiting ? 'Comes in at the end of the loop' : `Play pattern ${p.name} in this scene`}
            onMouseDown={(e) => e.stopPropagation()} // choosing a pattern shouldn't move the focus
            onClick={() => onPick(p.id)}
          >
            {p.name}
          </button>
        );
      })}
    </div>
  );
}
