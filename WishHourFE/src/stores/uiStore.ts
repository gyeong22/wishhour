import { create } from 'zustand';

interface UIState {
  isMenuOpen: boolean;
  toggleMenu: () => void;
  closeMenu: () => void;
  isWishModalOpen: boolean;
  wishEventId: number | null;
  openWishModal: (eventId?: number | null) => void;
  closeWishModal: () => void;
  // 모바일 홈 캐러셀 확대 상태 — 헤더 페이드아웃 제어용
  isHomeZoomed: boolean;
  setHomeZoomed: (v: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isMenuOpen: false,
  toggleMenu: () => set((state) => ({ isMenuOpen: !state.isMenuOpen })),
  closeMenu: () => set({ isMenuOpen: false }),
  isWishModalOpen: false,
  wishEventId: null,
  openWishModal: (eventId = null) => set({ isWishModalOpen: true, wishEventId: eventId }),
  closeWishModal: () => set({ isWishModalOpen: false, wishEventId: null }),
  isHomeZoomed: false,
  setHomeZoomed: (v) => set({ isHomeZoomed: v }),
}));