import { create } from 'zustand';

interface UiState {
  isConnected: boolean;
  connectionError: string | null;
  isLoading: boolean;
  selectedZone: 'fire' | 'forces' | null;
  
  setConnected: (connected: boolean) => void;
  setConnectionError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
  setSelectedZone: (zone: 'fire' | 'forces' | null) => void;
}

export const useUiStore = create<UiState>((set) => ({
  isConnected: false,
  connectionError: null,
  isLoading: false,
  selectedZone: null,

  setConnected: (connected) => set({ isConnected: connected }),
  setConnectionError: (error) => set({ connectionError: error }),
  setLoading: (loading) => set({ isLoading: loading }),
  setSelectedZone: (zone) => set({ selectedZone: zone })
}));