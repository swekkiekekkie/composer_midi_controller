/**
 * A lane's patterns as small numbered buttons (FR-P1). The lit one is what the lane plays in this
 * scene; none lit means it rests. One that comes in at the end of the loop blinks until then.
 *
 * Used in the lane header, and for every cell of the scene grid.
 */

import type { Id, Lane } from '../engine/model/types';

export function PatternPicker({ lane, playing, waiting, label, rest, onPick, onOpen }: {
  lane: Lane;
  /** The pattern it plays, or null when it rests. */
  playing: Id | null;
  waiting: boolean;
  label: string;
  /** Whether clicking the lit one lets the lane rest. */
  rest: boolean;
  onPick: (patternId: Id | null) => void;
  onOpen?: (patternId: Id) => void;
}) {
  return (
    <div className="pattern-picker" role="group" aria-label={label}>
      {lane.patterns.map((p) => {
        const on = p.id === playing;
        return (
          <button
            key={p.id}
            className={`pattern${on ? ' on' : ''}${on && waiting ? ' waiting' : ''}`}
            aria-pressed={on}
            aria-label={`${lane.name} pattern ${p.name}`}
            title={on && waiting ? 'Comes in at the end of the loop' : on && rest ? 'Click to let this lane rest in this scene' : `Play pattern ${p.name}`}
            onClick={() => (on ? rest && onPick(null) : onPick(p.id))}
            onDoubleClick={() => onOpen?.(p.id)}
          >
            {p.name}
          </button>
        );
      })}
    </div>
  );
}
