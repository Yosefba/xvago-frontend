import { create } from 'zustand';

type UiState = {
  filterPanelOpen: boolean;
  toggleFilterPanel: () => void;
  closeFilterPanel: () => void;
};

export const useUIStore = create<UiState>(set => ({
  filterPanelOpen: false,
  toggleFilterPanel: () => set(state => ({ filterPanelOpen: !state.filterPanelOpen })),
  closeFilterPanel: () => set(() => ({ filterPanelOpen: false })),
}));
