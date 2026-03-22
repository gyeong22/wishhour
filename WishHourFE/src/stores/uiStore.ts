import { create } from 'zustand';

interface UIState {
  isMenuOpen: boolean;
  toggleMenu: () => void;
  closeMenu: () => void;
  isWishModalOpen: boolean;
  wishEventId: number | null;
  openWishModal: (eventId?: number | null) => void;
  closeWishModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isMenuOpen: false,
  toggleMenu: () => set((state) => ({ isMenuOpen: !state.isMenuOpen })),
  closeMenu: () => set({ isMenuOpen: false }),
  isWishModalOpen: false,
  wishEventId: null,
  openWishModal: (eventId = null) => set({ isWishModalOpen: true, wishEventId: eventId }),
  closeWishModal: () => set({ isWishModalOpen: false, wishEventId: null }),
}));