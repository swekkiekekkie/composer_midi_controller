import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { openStartupSong, startAutosave } from './state/persist';
import { initAppStore } from './state/store';
import './styles.css';

// Open the last song from the library before the first render, then save automatically.
const { id, song } = openStartupSong();
const store = initAppStore(song, id);
startAutosave(store);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
