import React from 'react';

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

/**
 * 자글자글하게 움직이는 말풍선 컴포넌트
 *
 * 위치 지정은 부모가 담당 (position: absolute 등)
 * @param text - 말풍선 안에 표시할 텍스트
 */
export default function SpeechBubble({ text }: { text: React.ReactNode }) {
  return (
    <>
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

      <div style={{ position: 'relative', whiteSpace: 'nowrap' }}>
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
