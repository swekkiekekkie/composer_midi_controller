import { ActionBar } from './ui/ActionBar';
import { WordCard } from './ui/Explained';
import { useApp } from './state/store';
import { LanesView } from './ui/LanesView';
import { Reader } from './ui/Reader';
import { RecordDialog } from './ui/RecordDialog';
import { KitDialog } from './ui/KitDialog';
import { ExportDialog } from './ui/ExportDialog';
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
      <Reader />
      <WordCard />
      <RecordDialog />
      <KitDialog />
      <ExportDialog />
    </div>
  );
}
