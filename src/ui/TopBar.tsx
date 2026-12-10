/** The top bar from 07: transport, tempo, swing, lens, key, device, to-do, print. Static in M0. */
export function TopBar() {
  return (
    <header className="top-bar">
      <div className="group">
        <button className="icon-button" aria-label="Play" disabled title="Comes in M1">
          ▶
        </button>
        <button className="icon-button" aria-label="Stop" disabled title="Comes in M1">
          ■
        </button>
        <span className="field">120 BPM</span>
        <span className="field">swing 0%</span>
      </div>
      <div className="group">
        <span className="field">Lens: none</span>
        <span className="field">Key: –</span>
      </div>
      <div className="group">
        <span className="field muted">○ OP-XY not connected</span>
      </div>
    </header>
  );
}
