import type { ReactNode } from 'react';
import WishPage from '../../pages/WishPage';
import { useUIStore } from '../../stores/uiStore';
import { useClickableCursor } from '../../hooks/useClickableCursor';

type AppProviderProps = {
  children: ReactNode;
};

export function AppProvider({ children }: AppProviderProps) {
  const { isWishModalOpen, wishEventId, closeWishModal } = useUIStore();
  useClickableCursor();

  return (
    <>
      {children}
      {isWishModalOpen && <WishPage onClose={closeWishModal} eventId={wishEventId} />}
    </>
  );
}