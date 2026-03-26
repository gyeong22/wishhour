import type { RefObject } from 'react';
import type { WishDetail } from '../../users/api';
import WishDetailCard from './WishDetailCard';

const DETAIL_OVERLAY =
  'fixed inset-0 z-50 flex items-center justify-center bg-[rgba(48,41,68,0.42)] ' +
  'p-[5.68vw] md:p-[3.4vw] lg:p-[2vw]';

const DETAIL_PANEL =
  'w-full max-w-[82vw] flex flex-col ' +
  'border-[0.5vw] border-[#4a435d] rounded-[2.22vw] ' +
  'bg-[rgba(243,242,245,0.96)] shadow-[0_8px_18px_rgba(34,27,54,0.12)] ' +
  'px-[5.33vw] pt-[3.97vw] pb-[4.44vw] ' +
  'md:max-w-[49vw] md:border-[0.3vw] md:rounded-[1.3vw] md:px-[3.19vw] md:pt-[2.38vw] md:pb-[2.65vw] ' +
  'lg:max-w-[29vw] lg:border-[0.156vw] lg:rounded-[0.625vw] lg:px-[1.875vw] lg:pt-[1.4vw] lg:pb-[1.56vw]';

const DETAIL_MIN_H = 'min-h-[82vw] md:min-h-[49vw] lg:min-h-[29vw]';

type WishDetailModalProps = {
  open: boolean;
  onClose: () => void;
  panelRef: RefObject<HTMLDivElement | null>;
  wishDetail: WishDetail | null;
  isLoading: boolean;
  message: string;
  toLabel: string;
  onShare: () => void;
  onReport: () => void;
  isSharing: boolean;
};

export default function WishDetailModal({
  open,
  onClose,
  panelRef,
  wishDetail,
  isLoading,
  message,
  toLabel,
  onShare,
  onReport,
  isSharing,
}: WishDetailModalProps) {
  if (!open) return null;

  return (
    <div
      className={DETAIL_OVERLAY}
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <WishDetailCard
        containerClassName={`${DETAIL_PANEL} ${DETAIL_MIN_H}`}
        closeButtonLabel="닫기"
        closeButtonClassName="self-end"
        onClose={onClose}
        panelRef={panelRef}
        wishDetail={wishDetail}
        isLoading={isLoading}
        message={message}
        toLabel={toLabel}
        onShare={onShare}
        onReport={onReport}
        isSharing={isSharing}
      />
    </div>
  );
}
