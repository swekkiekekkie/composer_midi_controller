/** Whether the Credits and licences dialog (CreditsDialog.tsx) is open. */
import { createStore } from 'zustand/vanilla';

export const creditsStore = createStore<{ open: boolean }>()(() => ({ open: false }));
export const openCredits = (): void => creditsStore.setState({ open: true });
export const closeCredits = (): void => creditsStore.setState({ open: false });
