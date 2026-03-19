import { create } from 'zustand';

interface UIState {
  isMenuOpen: boolean;
  toggleMenu: () => void;
  closeMenu: () => void;
   isWishModalOpen: boolean;
  openWishModal: () => void;
  closeWishModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isMenuOpen: false,
  toggleMenu: () => set((state) => ({ isMenuOpen: !state.isMenuOpen })),
  closeMenu: () => set({ isMenuOpen: false }),
  isWishModalOpen: false,
  openWishModal: () => set({ isWishModalOpen: true }),
  closeWishModal: () => set({ isWishModalOpen: false }),
}));