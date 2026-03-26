import { useCallback, useState, type RefObject } from 'react';
import { downloadWishBlob } from '../utils/wishDetail';

type UseWishImageShareParams = {
  panelRef: RefObject<HTMLDivElement | null>;
  fileName: string;
  canShare: boolean;
};

export function useWishImageShare({ panelRef, fileName, canShare }: UseWishImageShareParams) {
  const [isSharing, setIsSharing] = useState(false);
  const [isShareCompleteOpen, setIsShareCompleteOpen] = useState(false);

  const resetShareState = useCallback(() => {
    setIsShareCompleteOpen(false);
  }, []);

  const closeShareCompleteModal = useCallback(() => {
    setIsShareCompleteOpen(false);
  }, []);

  const handleShare = useCallback(async () => {
    if (!panelRef.current || !canShare || isSharing) return;

    setIsSharing(true);

    try {
      const { toBlob } = await import('html-to-image');

      await document.fonts?.ready;

      const pixelRatio = typeof window === 'undefined' ? 2 : Math.max(2, window.devicePixelRatio || 1);
      const blob = await toBlob(panelRef.current, {
        backgroundColor: 'rgba(243, 242, 245, 0.96)',
        cacheBust: true,
        pixelRatio,
        filter: (node) => !(node instanceof HTMLElement && node.dataset.shareExclude === 'true'),
      });

      if (!blob) {
        throw new Error('Failed to create wish image.');
      }

      downloadWishBlob(blob, fileName);
      setIsShareCompleteOpen(true);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    } finally {
      setIsSharing(false);
    }
  }, [canShare, fileName, isSharing, panelRef]);

  return {
    isSharing,
    isShareCompleteOpen,
    handleShare,
    closeShareCompleteModal,
    resetShareState,
  };
}
