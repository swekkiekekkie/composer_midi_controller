import { ActionBar } from './ui/ActionBar';
import { useApp } from './state/store';
import { LanesView } from './ui/LanesView';
import { ScenesView } from './ui/ScenesView';
import { TopBar } from './ui/TopBar';
import { useKeyboard } from './ui/useKeyboard';

export default function App() {
  useKeyboard();
  const view = useApp((s) => s.view);
  return (
    <div className="app">
      <TopBar />
      <main className="main-area">
        {view === 'lanes' ? <LanesView /> : <ScenesView />}
      </main>
      <ActionBar />
    </div>
  );
}
