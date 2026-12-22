import { ActionBar } from './ui/ActionBar';
import { WordCard } from './ui/Explained';
import { getAppStore } from './state/store';
import { LanesView } from './ui/LanesView';
import { Reader } from './ui/Reader';
import { RecordDialog } from './ui/RecordDialog';
import { KitDialog } from './ui/KitDialog';
import { CreditsDialog } from './ui/CreditsDialog';
import { ExportDialog } from './ui/ExportDialog';
import { SceneBar } from './ui/SceneBar';
import { SongStrip } from './ui/SongStrip';
import { TopBar } from './ui/TopBar';
import { useKeyboard } from './ui/useKeyboard';

export default function App() {
  useKeyboard();
  return (
    <div className="app">
      <TopBar />
      <SceneBar />
      <SongStrip />
      <main
        className="main-area"
        // A click on the empty space below the lanes lets go of the lane (D74).
        onMouseDown={(e) => {
          if (e.target === e.currentTarget || (e.target as Element).classList?.contains('lanes-view') || (e.target as Element).classList?.contains('lanes-scroll')) getAppStore().getState().unfocus();
        }}
      >
        <LanesView />
      </main>
      <ActionBar />
      <Reader />
      <WordCard />
      <RecordDialog />
      <KitDialog />
      <ExportDialog />
      <CreditsDialog />
    </div>
  );
}
