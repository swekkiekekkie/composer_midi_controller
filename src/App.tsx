import { ActionBar } from './ui/ActionBar';
import { LanesView } from './ui/LanesView';
import { TopBar } from './ui/TopBar';
import { useKeyboard } from './ui/useKeyboard';

export default function App() {
  useKeyboard();
  return (
    <div className="app">
      <TopBar />
      <main className="main-area">
        <LanesView />
      </main>
      <ActionBar />
    </div>
  );
}
