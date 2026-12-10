/** Whether the Open list (OpenDialog.tsx) is showing. The song menu and Ctrl+O open it. */

import { createStore } from 'zustand/vanilla';

export const songListStore = createStore<{ open: boolean }>()(() => ({ open: false }));

export function showSongList(open: boolean): void {
  songListStore.setState({ open });
}
