// ============================================
// ScrollArrow — 스크롤/슬라이드 이동 유도 화살표
// up/down: 페이지 수직 스크롤, left/right: onClick으로 동작 주입
// ============================================

type ScrollArrowProps = {
  direction?: 'down' | 'up' | 'left' | 'right';
  onClick?: () => void;
  /** 기본 absolute 위치 클래스를 덮어쓸 때 사용 */
  className?: string;
};

/** 화살표 깜박임 애니메이션 — 이 컴포넌트를 사용하는 페이지에서 주입 필요 */
export const SCROLL_ARROW_KEYFRAMES = `
  @keyframes scrollArrowGlow {
    0%, 100% { opacity: 0.35; filter: drop-shadow(0 0 0px rgba(255,255,255,0)); }
    50% { opacity: 1; filter: drop-shadow(0 0 6px rgba(255,255,255,0.75)); }
  }
`;

// 방향별 SVG viewBox — 수직(up/down)은 가로형, 수평(left/right)은 세로형
const VIEWBOX: Record<NonNullable<ScrollArrowProps['direction']>, string> = {
  up:    '0 0 24 14',
  down:  '0 0 24 14',
  left:  '0 0 14 24',
  right: '0 0 14 24',
};

// 방향별 chevron polyline 좌표
const POINTS: Record<NonNullable<ScrollArrowProps['direction']>, string> = {
  up:    '1,13 12,1 23,13',
  down:  '1,1 12,13 23,1',
  left:  '13,1 1,12 13,23',
  right: '1,1 13,12 1,23',
};

// 방향별 절대 위치 클래스
const POSITION_CLASS: Record<NonNullable<ScrollArrowProps['direction']>, string> = {
  up:    'absolute top-[9vh]    left-1/2  -translate-x-1/2',
  down:  'absolute bottom-[9vh] left-1/2  -translate-x-1/2',
  left:  'absolute left-[4vw]   top-1/2   -translate-y-1/2',
  right: 'absolute right-[4vw]  top-1/2   -translate-y-1/2',
};

// 방향별 aria-label
const ARIA_LABEL: Record<NonNullable<ScrollArrowProps['direction']>, string> = {
  up:    '위로 스크롤',
  down:  '아래로 스크롤',
  left:  '이전 섹션',
  right: '다음 섹션',
};

// 방향별 SVG 크기 클래스 (수직/수평 구분)
const SVG_SIZE_CLASS: Record<NonNullable<ScrollArrowProps['direction']>, string> = {
  up:    'w-[3vw] md:w-[2vw] lg:w-[1.4vw]',
  down:  'w-[3vw] md:w-[2vw] lg:w-[1.4vw]',
  left:  'h-[3vw] md:h-[2vw] lg:h-[1.4vw]',
  right: 'h-[3vw] md:h-[2vw] lg:h-[1.4vw]',
};

export default function ScrollArrow({ direction = 'down', onClick, className }: ScrollArrowProps) {
  const handleClick = () => {
    if (onClick) {
      onClick();
      return;
    }
    // onClick 미제공 시 기본 수직 스크롤 동작
    if (direction === 'down') {
      window.scrollTo({ top: document.documentElement.scrollHeight - window.innerHeight, behavior: 'smooth' });
    } else if (direction === 'up') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ARIA_LABEL[direction]}
      className={`${className ?? POSITION_CLASS[direction]} z-[11] cursor-pointer border-none bg-transparent p-[1vw] md:p-[0.6vw] lg:p-[0.4vw]`}
    >
      <svg
        className={`${SVG_SIZE_CLASS[direction]} text-white/40 [animation:scrollArrowGlow_1.8s_ease-in-out_infinite]`}
        viewBox={VIEWBOX[direction]}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points={POINTS[direction]} />
      </svg>
    </button>
  );
}
