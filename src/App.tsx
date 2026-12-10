import { LanesView } from './ui/LanesView';
import { TopBar } from './ui/TopBar';

export default function App() {
  return (
    <div className="app">
      <TopBar />
      <nav className="view-switch" aria-label="View">
        <button className="tab active" aria-pressed="true">
          Lanes
        </button>
        <button className="tab" aria-pressed="false" disabled title="Comes in M5">
          Scenes
        </button>
      </nav>
      <main className="main-area">
        <LanesView />
      </main>
    </div>
  );
}
