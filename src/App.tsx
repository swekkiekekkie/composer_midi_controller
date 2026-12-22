import { ActionBar } from './ui/ActionBar';
import { WordCard } from './ui/Explained';
import { getAppStore, useApp } from './state/store';
import { LanesView } from './ui/LanesView';
import { Reader } from './ui/Reader';
import { RecordDialog } from './ui/RecordDialog';
import { KitDialog } from './ui/KitDialog';
import { CreditsDialog } from './ui/CreditsDialog';
import { ExportDialog } from './ui/ExportDialog';
import { SceneBar } from './ui/SceneBar';
import { SongScreen } from './ui/SongScreen';
import { useFollowScene } from './ui/useFollowScene';
import { TopBar } from './ui/TopBar';
import { useKeyboard } from './ui/useKeyboard';

export default function App() {
  useKeyboard();
  useFollowScene();
  const view = useApp((s) => s.view);
  return (
    <div className={`app${view === 'song' ? ' song-view' : ''}`}>
      <TopBar />
      {view === 'song' ? (
        <main className="main-area song-area">
          <SongScreen />
        </main>
      ) : (
        <>
          <SceneBar />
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
        </>
      )}
      <Reader />
      <WordCard />
      <RecordDialog />
      <KitDialog />
      <ExportDialog />
      <CreditsDialog />
    </div>
  );
}
