import type { RefObject } from 'react';
import type { WishDetail } from '../../users/api';
import { formatWishDateTime } from '../utils/wishDetail';

const TEXT_XS = 'text-[3.08vw] md:text-[1.6vw] lg:text-[0.9vw]';
const CLOSE_BTN_BASE =
  `border-none bg-transparent font-ui cursor-pointer p-0 text-[#4a4666] ${TEXT_XS} ` +
  'mb-[3.95vw] md:mb-[2.36vw] lg:mb-[1.39vw]';
const META_ROW = 'flex items-center justify-between gap-[4.54vw] md:gap-[2.72vw] lg:gap-[1.6vw]';
const BODY_SECTION =
  'border-t border-dashed border-[rgba(73,68,97,0.45)] flex-1 ' +
  'py-[4.73vw] md:py-[2.83vw] lg:py-[1.67vw]';
const CONTENT_GAP = 'flex flex-col flex-1 gap-[3.55vw] md:gap-[2.12vw] lg:gap-[1.25vw]';
const BODY_TEXT = `m-0 text-[#4a4666] leading-[1.85] whitespace-pre-wrap break-words ${TEXT_XS}`;
const FROM_LINE =
  `mt-auto border-t border-dashed border-[rgba(73,68,97,0.45)] text-right text-[#4a4666] ${TEXT_XS} ` +
  'pt-[4.73vw] md:pt-[2.83vw] lg:pt-[1.67vw]';
const ACTIONS_ROW = 'flex justify-end gap-[2.76vw] md:gap-[1.65vw] lg:gap-[0.97vw]';
const ACTION_BTN =
  `border-none bg-transparent font-ui cursor-pointer p-0 text-[rgba(74,70,102,0.72)] ` +
  `disabled:opacity-[0.7] ${TEXT_XS}`;
const MSG_TEXT =
  `text-center text-[#4a4666] ${TEXT_XS} ` +
  'mt-[15.78vw] md:mt-[9.44vw] lg:mt-[5.56vw]';
const EMPTY_MESSAGE = '소원 정보를 찾을 수 없습니다.';

type WishDetailCardProps = {
  containerClassName: string;
  closeButtonLabel: string;
  closeButtonClassName: string;
  onClose: () => void;
  panelRef?: RefObject<HTMLDivElement | null>;
  wishDetail: WishDetail | null;
  isLoading: boolean;
  message: string;
  toLabel: string;
  onShare: () => void;
  onReport: () => void;
  isSharing: boolean;
};

export default function WishDetailCard({
  containerClassName,
  closeButtonLabel,
  closeButtonClassName,
  onClose,
  panelRef,
  wishDetail,
  isLoading,
  message,
  toLabel,
  onShare,
  onReport,
  isSharing,
}: WishDetailCardProps) {
  return (
    <div className={containerClassName} ref={panelRef}>
      <button
        type="button"
        className={`${CLOSE_BTN_BASE} ${closeButtonClassName}`}
        onClick={onClose}
        data-share-exclude="true"
      >
        {'<-'} {closeButtonLabel}
      </button>

      {isLoading ? (
        <p className={MSG_TEXT}>소원 정보를 불러오는 중입니다.</p>
      ) : wishDetail ? (
        <div className={CONTENT_GAP}>
          <div className={META_ROW}>
            <p className={`m-0 text-[#4a4666] ${TEXT_XS}`}>TO. {toLabel || '-'}</p>
            <p className={`m-0 text-[#4a4666] ${TEXT_XS}`}>{formatWishDateTime(wishDetail.createdAt)}</p>
          </div>

          <div className={BODY_SECTION}>
            <p className={BODY_TEXT}>
              {wishDetail.status === 'REPORTED' ? '신고된 소원입니다.' : wishDetail.content}
            </p>
          </div>

          <p className={FROM_LINE}>FROM. {wishDetail.nickname ?? '익명'}</p>

          <div className={ACTIONS_ROW} data-share-exclude="true">
            <button type="button" className={ACTION_BTN} onClick={onShare} disabled={isSharing}>
              공유하기
            </button>
            <button type="button" className={ACTION_BTN} onClick={onReport}>
              신고하기
            </button>
          </div>
        </div>
      ) : (
        <p className={MSG_TEXT}>{message || EMPTY_MESSAGE}</p>
      )}
    </div>
  );
}
