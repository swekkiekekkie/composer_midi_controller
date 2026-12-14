import { ActionBar } from './ui/ActionBar';
import { WordCard } from './ui/Explained';
import { getAppStore, useApp } from './state/store';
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
      <main
        className="main-area"
        // A click on the empty space below the lanes lets go of the lane (D74).
        onMouseDown={(e) => {
          if (e.target === e.currentTarget || (e.target as Element).classList?.contains('lanes-view')) getAppStore().getState().unfocus();
        }}
      >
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
