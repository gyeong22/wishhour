import { useEffect, useState, type ReactNode } from 'react';                                                                                                                  
import WishPage from '../../pages/WishPage';                                                                                                                                  
import { useUIStore } from '../../stores/uiStore';                                                                                                                            
import { useClickableCursor } from '../../hooks/useClickableCursor';                                                                                                          
import { refreshAccessToken } from '../../lib/axios';
import StarTrail from '../../components/common/StarTrail';

type AppProviderProps = {
  children: ReactNode;
};

export function AppProvider({ children }: AppProviderProps) {
  const { isWishModalOpen, wishEventId, closeWishModal } = useUIStore();
  const [bootstrapped, setBootstrapped] = useState(false); 

  useClickableCursor();

  useEffect(() => {                                                                                                                                                           
      let mounted = true;                                                                                                                                                       
                                                                                                                                                                                
      void (async () => {                                                                                                                                                       
        try {                                                                                                                                                                   
          await refreshAccessToken(); // refresh 쿠키로 access token 복원                                                                                                       
        } finally {                                                                                                                                                             
          if (mounted) setBootstrapped(true);                                                                                                                                   
        }
      })();                                                                                                                                                                     
                                                                                                                                                                                
      return () => {                                                                                                                                                            
        mounted = false;                                                                                                                                                        
      };                                                                                                                                                                        
    }, []);                                                                                                                                                                     
                                                                                                                                                                                
  if (!bootstrapped) return null;

  return (
    <>
      {children}
      <StarTrail />
      {isWishModalOpen && <WishPage onClose={closeWishModal} eventId={wishEventId} />}
    </>
  );
}