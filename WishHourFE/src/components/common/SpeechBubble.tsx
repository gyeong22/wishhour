import React, { useEffect, useState } from 'react';

// ============================================
// 말풍선 필터 설정
// ============================================
/** 노이즈 주파수 — 클수록 잔잔하고 작을수록 굵게 자글거림 */
const BUBBLE_FILTER_BASE_FREQUENCY = '0.06';
/** 노이즈 레이어 수 — 클수록 복잡한 질감 */
const BUBBLE_FILTER_OCTAVES = 2;
/** 애니메이션 seed 범위 — 이 값이 변하면서 노이즈 패턴이 바뀜 */
const BUBBLE_FILTER_SEED_VALUES = '1;20;1';
/** 한 사이클 시간 — 짧을수록 빠르게 꿈틀거림 */
const BUBBLE_FILTER_DURATION = '8s';
/** 변위 강도 — 클수록 테두리가 크게 흔들림 */
const BUBBLE_FILTER_SCALE = 6;

// ============================================
// 말풍선 색상 / 텍스트
// ============================================
/** 말풍선 배경색 */
const COLOR_BUBBLE_BG = 'white';
/** 말풍선 텍스트 색상 */
const COLOR_BUBBLE_TEXT = '#2a2535';
/** 말풍선 텍스트 크기 */
const BUBBLE_FONT_SIZE = '1vw';
/** 말풍선 내부 여백 */
const BUBBLE_PADDING = '1.3vw 1.5vw';
/** 말풍선 모서리 둥글기 */
const BUBBLE_BORDER_RADIUS = '1.5vw';

// ============================================
// 등장 / 퇴장 애니메이션 설정
// ============================================
/** 등장·퇴장 애니메이션 재생 시간 */
const BUBBLE_APPEAR_DURATION = '0.35s';
/** 등장 easing — 끝에서 살짝 튀는 느낌 */
const BUBBLE_APPEAR_EASING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
/** 퇴장 easing — 빠르게 오므라드는 느낌 */
const BUBBLE_DISAPPEAR_EASING = 'cubic-bezier(0.36, 0, 0.66, -0.56)';

const bubbleAnimCSS = `
  @keyframes bubbleAppear {
    from { transform: scale(0); opacity: 0; }
    to   { transform: scale(1); opacity: 1; }
  }
  @keyframes bubbleDisappear {
    from { transform: scale(1); opacity: 1; }
    to   { transform: scale(0); opacity: 0; }
  }
`;

/**
 * 자글자글하게 움직이는 말풍선 컴포넌트
 *
 * 위치 지정은 부모가 담당 (position: absolute 등)
 * @param text      - 말풍선 안에 표시할 텍스트
 * @param isVisible - false로 바뀌면 줄어들면서 사라지는 퇴장 애니메이션 재생
 */
export default function SpeechBubble({ text, isVisible = true }: { text: React.ReactNode; isVisible?: boolean }) {
  // isVisible이 false가 되어도 퇴장 애니메이션이 끝날 때까지 DOM에 유지
  const [shouldRender, setShouldRender] = useState(isVisible);
  // 'appear' | 'disappear'
  const [phase, setPhase] = useState<'appear' | 'disappear'>(isVisible ? 'appear' : 'disappear');

  useEffect(() => {
    if (isVisible) {
      setShouldRender(true);
      setPhase('appear');
    } else {
      setPhase('disappear');
    }
  }, [isVisible]);

  if (!shouldRender) return null;

  const animation =
    phase === 'appear'
      ? `bubbleAppear ${BUBBLE_APPEAR_DURATION} ${BUBBLE_APPEAR_EASING} both`
      : `bubbleDisappear ${BUBBLE_APPEAR_DURATION} ${BUBBLE_DISAPPEAR_EASING} forwards`;

  return (
    <>
      <style>{bubbleAnimCSS}</style>
      {/* 자글자글 애니메이션 필터 정의 */}
      <svg style={{ position: 'absolute', width: 0, height: 0 }}>
        <defs>
          <filter id="speech-bubble-filter">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={BUBBLE_FILTER_BASE_FREQUENCY}
              numOctaves={BUBBLE_FILTER_OCTAVES}
              result="noise"
            >
              <animate
                attributeName="seed"
                values={BUBBLE_FILTER_SEED_VALUES}
                dur={BUBBLE_FILTER_DURATION}
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={BUBBLE_FILTER_SCALE}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* 꼬리 기준(하단 중앙)에서 scale 0 ↔ 1로 등장·퇴장 */}
      <div
        style={{
          position: 'relative',
          whiteSpace: 'nowrap',
          transformOrigin: 'bottom center',
          animation,
        }}
        onAnimationEnd={() => {
          // 퇴장 애니메이션 완료 후 DOM에서 제거
          if (phase === 'disappear') setShouldRender(false);
        }}
      >
        {/* 자글자글한 배경 레이어 */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: COLOR_BUBBLE_BG,
          borderRadius: BUBBLE_BORDER_RADIUS,
          filter: 'url(#speech-bubble-filter)',
        }} />

        {/* 텍스트 레이어 (filter 없음) */}
        <div style={{
          position: 'relative',
          color: COLOR_BUBBLE_TEXT,
          fontSize: BUBBLE_FONT_SIZE,
          fontWeight: 800,
          padding: BUBBLE_PADDING,
          lineHeight: 1.4,
        }}>
          {text}
        </div>

        {/* 꼬리 (SVG — filter 적용) */}
        <svg style={{
          position: 'absolute',
          bottom: '-0.9vw', left: '50%', transform: 'translateX(-50%)',
          width: '1vw', height: '1.4vw',
          overflow: 'visible',
          filter: 'url(#speech-bubble-filter)',
        }} viewBox="0 0 10 9">
          <polygon points="0,0 10,0 5,9" fill={COLOR_BUBBLE_BG} />
        </svg>
      </div>
    </>
  );
}