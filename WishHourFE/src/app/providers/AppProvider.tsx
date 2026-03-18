import type { ReactNode } from 'react';
import WishPage from '../../pages/WishPage';
import { useUIStore } from '../../stores/uiStore';

type AppProviderProps = {
  children: ReactNode;
};

export function AppProvider({ children }: AppProviderProps) {
  const { isWishModalOpen, closeWishModal } = useUIStore();

  return (
    <>
      {children}
      {isWishModalOpen && <WishPage onClose={closeWishModal} />}
    </>
  );
}