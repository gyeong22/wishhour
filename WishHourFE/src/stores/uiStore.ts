import { create } from 'zustand';
import { CURRENT_EVENT_ID } from '../lib/event';

interface UIState {
  isMenuOpen: boolean;
  toggleMenu: () => void;
  closeMenu: () => void;
  isWishModalOpen: boolean;
  wishEventId: number;
  openWishModal: () => void;
  closeWishModal: () => void;
  isLightsOff: boolean;
  setLightsOff: (v: boolean) => void;
  isDroppingScene: boolean;
  setIsDroppingScene: (v: boolean) => void;
  // 모바일 홈 캐러셀 확대 상태 — 헤더 페이드아웃 제어용
  isHomeZoomed: boolean;
  setHomeZoomed: (v: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isMenuOpen: false,
  toggleMenu: () => set((state) => ({ isMenuOpen: !state.isMenuOpen })),
  closeMenu: () => set({ isMenuOpen: false }),
  isWishModalOpen: false,
  wishEventId: CURRENT_EVENT_ID,
  openWishModal: () => set({ isWishModalOpen: true }),
  closeWishModal: () => set({ isWishModalOpen: false, isLightsOff: false, isDroppingScene: false }),
  isLightsOff: false,
  setLightsOff: (v) => set({ isLightsOff: v }),
  isDroppingScene: false,
  setIsDroppingScene: (v) => set({ isDroppingScene: v }),
  isHomeZoomed: false,
  setHomeZoomed: (v) => set({ isHomeZoomed: v }),
}));
