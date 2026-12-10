import { TestChord } from './TestChord';

/** The Lanes view from 07. Empty in M0: the analysed chords lane and an Add lane button. */
export function LanesView() {
  return (
    <div className="lanes-view">
      <div className="lane-row analysed">
        <div className="lane-header">Analysed chords</div>
        <div className="lane-body muted">Nothing to analyse yet</div>
      </div>
      <div className="lane-row">
        <div className="lane-header">
          <button className="add-lane" disabled title="Comes in M1">
            + Add lane
          </button>
        </div>
        <div className="lane-body" />
      </div>
      <TestChord />
    </div>
  );
}
