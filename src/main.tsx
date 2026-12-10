import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { loadSavedSong, startAutosave } from './state/persist';
import { initAppStore } from './state/store';
import './styles.css';

// Load the saved song before the first render, then save automatically from here on.
const store = initAppStore(loadSavedSong());
startAutosave(store);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
