import { type ReactNode } from 'react';
import { createPortal } from 'react-dom';

// ============================================
// ✏️ 모달 토큰 — 여기서 수정하세요
// 모바일(×2.84) / 태블릿(×1.70) / 데스크톱(×1)
// ============================================

/** 모달 오버레이 */
export const MODAL_OVERLAY =
  'fixed inset-0 z-50 flex items-center justify-center bg-[rgba(48,41,68,0.42)] ' +
  'p-[5.68vw] md:p-[3.4vw] lg:p-[2vw]';

/** 모달 카드 */
export const MODAL_CARD =
  'w-full max-w-[82vw] border-[0.4vw] border-[rgba(104,97,125,0.78)] rounded-[1.19vw] ' +
  'bg-[rgba(232,231,234,0.98)] shadow-[0_20px_34px_rgba(20,14,37,0.18)] ' +
  'md:max-w-[49vw] md:border-[0.24vw] md:rounded-[0.71vw] ' +
  'lg:max-w-[29vw] lg:border-[0.14vw] lg:rounded-[0.42vw]';

/** 모달 내부 패딩 */
export const MODAL_PADDING =
  'px-[4.73vw] pt-[3.95vw] pb-[4.44vw] ' +
  'md:px-[2.83vw] md:pt-[2.36vw] md:pb-[2.65vw] ' +
  'lg:px-[1.67vw] lg:pt-[1.39vw] lg:pb-[1.56vw]';

/** 확인 모달 내부 */
export const MODAL_CONFIRM_CONTENT =
  'flex flex-col items-center gap-[3.55vw] px-[4.73vw] pt-[5.51vw] pb-[3.95vw] ' +
  'md:gap-[2.12vw] md:px-[2.83vw] md:pt-[3.3vw] md:pb-[2.36vw] ' +
  'lg:gap-[1.25vw] lg:px-[1.67vw] lg:pt-[1.94vw] lg:pb-[1.39vw]';

// ============================================
// 텍스트 크기 토큰
// ============================================

const TEXT_XS = 'text-[3.08vw] md:text-[1.6vw] lg:text-[0.9vw]';
const TEXT_SM = 'text-[3.33vw] md:text-[2vw] lg:text-[1.17vw]';
const TEXT_BASE = 'text-[2.84vw] md:text-[1.7vw] lg:text-[1vw]';
const TEXT_LG = 'text-[5.68vw] md:text-[3.4vw] lg:text-[2vw]';

// ============================================
// 모달 내부 요소 토큰
// ============================================

/** 모달 제목 */
export const MODAL_TITLE = `m-0 text-center text-[#4a4666] ${TEXT_LG}`;

/** 모달 설명 */
export const MODAL_DESC =
  `m-0 text-[#4a4666] text-center leading-[1.3] ${TEXT_XS} ` +
  'mt-[1.84vw] md:mt-[1.1vw] lg:mt-[0.69vw]';

/** 모달 확인 메시지 */
export const MODAL_CONFIRM_MSG =
  'text-[3.95vw] md:text-[2.36vw] lg:text-[1.39vw] m-0 text-[#4a4666] text-center';

/** 모달 레이블 */
export const MODAL_LABEL =
  `block text-[#4a4666] ${TEXT_SM} ` +
  'mt-[3.95vw] mb-[1.13vw] md:mt-[2.36vw] md:mb-[0.68vw] lg:mt-[0.97vw] lg:mb-[0.42vw]';

/** 모달 select */
export const MODAL_SELECT =
  `w-full border-[0.4vw] border-white/[0.92] rounded-[1.58vw] ` +
  `bg-[rgba(245,245,247,0.98)] text-[#4a4666] font-ui ${TEXT_SM} ` +
  'min-h-[9.07vw] px-[1.97vw] ' +
  'md:border-[0.24vw] md:rounded-[0.94vw] md:min-h-[5.42vw] md:px-[1.18vw] ' +
  'lg:border-[0.14vw] lg:rounded-[0.56vw] lg:min-h-[3.19vw] lg:px-[0.69vw]';

/** 모달 textarea */
export const MODAL_TEXTAREA =
  `w-full border-[0.4vw] border-white/[0.92] rounded-[1.58vw] ` +
  `bg-[rgba(245,245,247,0.98)] text-[#4a4666] font-ui resize-none leading-[1.7] ${TEXT_SM} ` +
  'min-h-[23.3vw] py-[2.76vw] px-[3.15vw] ' +
  'md:border-[0.24vw] md:rounded-[0.94vw] md:min-h-[13.9vw] md:py-[1.65vw] md:px-[1.89vw] ' +
  'lg:border-[0.14vw] lg:rounded-[0.56vw] lg:min-h-[8.19vw] lg:py-[0.97vw] lg:px-[1.11vw]';

/** 모달 도움말 텍스트 */
export const MODAL_HELP =
  `m-0 text-[#4a4666] text-right ${TEXT_XS} mt-[1.42vw] md:mt-[0.85vw] lg:mt-[0.5vw]`;

/** 모달 에러 텍스트 */
export const MODAL_ERROR =
  `m-0 text-[#8b3554] text-center ${TEXT_XS} mt-[1.42vw] md:mt-[0.85vw] lg:mt-[0.5vw]`;

/** 모달 액션 행 */
export const MODAL_ACTIONS =
  'flex justify-center gap-[2.42vw] mt-[3.97vw] ' +
  'md:gap-[1.45vw] md:mt-[2.38vw] ' +
  'lg:gap-[0.83vw] lg:mt-[1.4vw]';

/** 모달 버튼 — 기본 (금색) */
export const MODAL_BTN =
  `min-w-[19.7vw] border-none rounded-[1.19vw] bg-[#e4c28f] text-[#4a4666] font-ui cursor-pointer ` +
  `py-[2.16vw] px-[3.15vw] disabled:opacity-[0.72] disabled:cursor-wait ${TEXT_BASE} ` +
  'md:min-w-[11.8vw] md:rounded-[0.71vw] md:py-[1.29vw] md:px-[1.89vw] ' +
  'lg:min-w-[6.94vw] lg:rounded-[0.42vw] lg:py-[0.76vw] lg:px-[1.11vw]';

/** 모달 버튼 — 보조 (회색) */
export const MODAL_BTN_SECONDARY = `${MODAL_BTN} bg-[rgba(120,112,138,0.82)] text-[#f8f6ff]`;

// ============================================
// ModalCard 컴포넌트
// ============================================

type ModalCardProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** 카드에 추가할 className (MODAL_PADDING 등) */
  cardClassName?: string;
  /** true이면 createPortal로 body에 렌더링 (z-index 컨텍스트 분리 필요 시) */
  portal?: boolean;
  /** 오버레이 z-index 오버라이드 (기본 z-50) */
  zIndex?: number;
};

export default function ModalCard({
  open,
  onClose,
  children,
  cardClassName = '',
  portal = false,
  zIndex,
}: ModalCardProps) {
  if (!open) return null;

  const overlayClass = zIndex
    ? MODAL_OVERLAY.replace('z-50', '')
    : MODAL_OVERLAY;

  const modal = (
    <div
      className={overlayClass}
      style={zIndex ? { zIndex } : undefined}
      role="presentation"
      onClick={onClose}
    >
      <div
        className={`${MODAL_CARD} ${cardClassName}`}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );

  if (portal) return createPortal(modal, document.body);
  return modal;
}
