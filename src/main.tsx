import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { openStartupSong, startAutosave } from './state/persist';
import { initAppStore } from './state/store';
import { startMixSync } from './audio/mixSync';
import { reconnectMidi } from './audio/midi';
import './audio/benchmark'; // soundBenchmark() in the console
import './styles.css';

// Open the last song from the library before the first render, then save automatically.
const { id, song } = openStartupSong();
const store = initAppStore(song, id);
startAutosave(store);
startMixSync(store);
// Connect to the MIDI device you used last time, if the browser still allows it without asking.
void reconnectMidi();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
