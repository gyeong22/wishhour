import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

// ============================================
// 디자인 토큰
// ============================================
/**
 * 말풍선 컴포넌트 전반에서 사용하는 시각적 값을 구조적으로 관리한다.
 * 필터 / 색상 / 타이포그래피 / 애니메이션 / 크기 값을 한곳에 모아 유지보수를 쉽게 한다.
 */
const TOKENS = {
  filter: {
    baseFrequency: '0.06',
    octaves: 2,
    seedValues: '1;20;1',
    duration: '8s',
    scale: 6,
    id: 'speech-bubble-filter',
  },
  color: {
    bubbleBackground: 'white',
    bubbleText: '#2a2535',
  },
  typography: {
    fontSize: 'calc(1vw * var(--h, 1))',
    fontWeight: 800,
    lineHeight: 1.4,
  },
  spacing: {
    padding: 'calc(1.3vw * var(--h, 1)) calc(1.5vw * var(--h, 1))',
  },
  size: {
    borderRadius: 'calc(1.5vw * var(--h, 1))',
    tailWidth: 'calc(1vw * var(--h, 1))',
    tailHeight: 'calc(1.4vw * var(--h, 1))',
    tailBottomOffset: 'calc(-0.9vw * var(--h, 1))',
  },
  animation: {
    // 등장/퇴장 애니메이션 지속 시간 — 이 값 하나만 바꾸면 CSS와 JS 타이머 모두 반영된다
    durationMs: 500,
    appearEasing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    disappearEasing: 'cubic-bezier(0.36, 0, 0.66, -0.56)',
  },
} as const;

/** 말풍선 퇴장 애니메이션이 끝날 때까지 기다려야 하는 시간 (ms) — 외부 setTimeout에서 사용 */
export const SPEECH_BUBBLE_DURATION_MS = TOKENS.animation.durationMs;

// ============================================
// 애니메이션 CSS
// ============================================
/**
 * 말풍선 등장/퇴장 애니메이션을 전역 keyframes 문자열로 정의한다.
 * 말풍선은 꼬리 기준 하단 중앙을 축으로 scale 애니메이션을 수행한다.
 */
const BUBBLE_ANIMATION_CSS = `
  @keyframes bubbleAppear {
    from { transform: scale(0); opacity: 0; }
    to   { transform: scale(1); opacity: 1; }
  }

  @keyframes bubbleDisappear {
    from { transform: scale(1); opacity: 1; }
    to   { transform: scale(0); opacity: 0; }
  }
`;

// ============================================
// 타입 정의
// ============================================
/**
 * 말풍선 표시 상태를 나타내는 내부 phase 타입
 */
type BubblePhase = 'appear' | 'disappear';

/**
 * SpeechBubble 컴포넌트 props 타입
 */
type SpeechBubbleProps = {
  text: ReactNode;
  isVisible?: boolean;
  durationMs?: number; // 등장/퇴장 애니메이션 속도 override (기본값: TOKENS.animation.durationMs)
};

// ============================================
// 정적 스타일
// ============================================
/**
 * 상태값과 무관하게 고정으로 사용하는 스타일들
 * JSX 내부 인라인 스타일 난립을 줄이기 위해 별도 객체로 분리한다.
 */
const styles = {
  hiddenFilterSvg: {
    position: 'absolute',
    width: 0,
    height: 0,
  } satisfies CSSProperties,

  bubbleRoot: {
    position: 'relative',
    whiteSpace: 'nowrap',
    transformOrigin: 'bottom center',
  } satisfies CSSProperties,

  bubbleBackground: {
    position: 'absolute',
    inset: 0,
    background: TOKENS.color.bubbleBackground,
    borderRadius: TOKENS.size.borderRadius,
    filter: `url(#${TOKENS.filter.id})`,
  } satisfies CSSProperties,

  bubbleText: {
    position: 'relative',
    color: TOKENS.color.bubbleText,
    fontSize: TOKENS.typography.fontSize,
    fontWeight: TOKENS.typography.fontWeight,
    padding: TOKENS.spacing.padding,
    lineHeight: TOKENS.typography.lineHeight,
  } satisfies CSSProperties,

  tail: {
    position: 'absolute',
    bottom: TOKENS.size.tailBottomOffset,
    left: '50%',
    transform: 'translateX(-50%)',
    width: TOKENS.size.tailWidth,
    height: TOKENS.size.tailHeight,
    overflow: 'visible',
    filter: `url(#${TOKENS.filter.id})`,
  } satisfies CSSProperties,
} as const;

// ============================================
// 동적 스타일 생성 함수
// ============================================
/**
 * 현재 phase와 duration에 따라 등장/퇴장 애니메이션 문자열을 생성한다.
 */
function getBubbleAnimation(phase: BubblePhase, durationMs: number): string {
  const duration = `${durationMs}ms`;
  if (phase === 'appear') {
    return `bubbleAppear ${duration} ${TOKENS.animation.appearEasing} both`;
  }
  return `bubbleDisappear ${duration} ${TOKENS.animation.disappearEasing} forwards`;
}

/**
 * 루트 컨테이너에 현재 애니메이션 상태를 적용한 스타일을 생성한다.
 */
function getBubbleRootStyle(phase: BubblePhase, durationMs: number): CSSProperties {
  return {
    ...styles.bubbleRoot,
    animation: getBubbleAnimation(phase, durationMs),
  };
}

// ============================================
// SpeechBubble 컴포넌트
// ============================================
/**
 * 자글자글하게 움직이는 말풍선 컴포넌트
 *
 * 특징:
 * 1. SVG turbulence + displacement filter로 유기적인 표면 질감을 만든다.
 * 2. isVisible이 false가 되어도 퇴장 애니메이션이 끝날 때까지 DOM에 유지된다.
 * 3. 실제 위치 배치는 부모 컴포넌트가 담당한다.
 */
/** 뷰포트 너비에 비례한 displacement scale 계산 — 데스크톱 기준값 6 유지, 소형 화면에서 자동 감소 */
function getFilterScale(): number {
  return Math.max(1, (window.innerWidth / 100) * 0.47);
}

export default function SpeechBubble({ text, isVisible = true, durationMs = TOKENS.animation.durationMs }: SpeechBubbleProps) {
  const [filterScale, setFilterScale] = useState(getFilterScale);

  useEffect(() => {
    const update = () => setFilterScale(getFilterScale());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  /**
   * 렌더링 유지 여부
   * 퇴장 애니메이션 중에는 isVisible이 false여도 DOM을 유지하기 위해 사용한다.
   */
  const [isMounted, setIsMounted] = useState(isVisible);

  /**
   * phase는 isVisible에서 직접 파생한다.
   * useEffect를 거치면 렌더 사이클이 한 박자 늦어서 애니메이션이 누락되기 때문이다.
   */
  const phase: BubblePhase = isVisible ? 'appear' : 'disappear';

  /**
   * isVisible이 true로 바뀌면 (다음 등장 준비) 마운트 상태를 복원한다.
   */
  useEffect(() => {
    if (isVisible) setIsMounted(true);
  }, [isVisible]);

  /**
   * 퇴장 애니메이션이 끝난 뒤에만 실제 DOM에서 제거한다.
   */
  const handleAnimationEnd = () => {
    if (!isVisible) setIsMounted(false);
  };

  if (!isMounted) {
    return null;
  }

  return (
      <>
        {/* 말풍선 등장/퇴장 keyframes 정의 */}
        <style>{BUBBLE_ANIMATION_CSS}</style>

        {/* 자글자글한 외곽 질감을 만들기 위한 SVG 필터 정의 */}
        <svg style={styles.hiddenFilterSvg} aria-hidden="true">
          <defs>
            <filter id={TOKENS.filter.id}>
              <feTurbulence
                  type="fractalNoise"
                  baseFrequency={TOKENS.filter.baseFrequency}
                  numOctaves={TOKENS.filter.octaves}
                  result="noise"
              >
                <animate
                    attributeName="seed"
                    values={TOKENS.filter.seedValues}
                    dur={TOKENS.filter.duration}
                    repeatCount="indefinite"
                />
              </feTurbulence>

              <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale={filterScale}
                  xChannelSelector="R"
                  yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>

        {/* 말풍선 본체
          꼬리 기준 하단 중앙을 축으로 등장/퇴장 애니메이션이 적용된다. */}
        <div style={getBubbleRootStyle(phase, durationMs)} onAnimationEnd={handleAnimationEnd}>
          {/* 필터가 적용되는 배경 레이어 */}
          <div style={styles.bubbleBackground} />

          {/* 텍스트 레이어
            텍스트 가독성을 위해 filter는 적용하지 않는다. */}
          <div style={styles.bubbleText}>{text}</div>

          {/* 말풍선 꼬리
            배경과 동일한 필터를 적용해 본체와 시각적으로 연결한다. */}
          <svg style={styles.tail} viewBox="0 0 10 9" aria-hidden="true">
            <polygon points="0,0 10,0 5,9" fill={TOKENS.color.bubbleBackground} />
          </svg>
        </div>
      </>
  );
}
