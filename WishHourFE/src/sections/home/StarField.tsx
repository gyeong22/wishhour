import { memo } from 'react';
import type { CSSProperties } from 'react';

// ============================================
// 타입 정의
// ============================================
type StarLayerConfig = {
  starSize: string; // 별 점 크기 (vw)
  tileSize: string; // 패턴 반복 간격 (클수록 별이 드문드문)
  offset:   string; // backgroundPosition 오프셋 — 레이어마다 다른 위치에 별이 찍히게 함
  duration: number; // 반짝임 주기 (s) — 서로 소수 관계면 패턴이 오래 안 겹침
  delay:    number; // 반짝임 시작 딜레이 (s)
  height?:  string; // 레이어 높이 — 없으면 전체(inset:0), 있으면 상단 영역만
  cross?:   boolean; // true면 십자 빛줄기 별 모양, false/없으면 부드러운 원형 glow
};

// ============================================
// 디자인 토큰
// ============================================
const STAR_COLOR = 'rgba(255,255,255,0.8)';

// ============================================
// 별 레이어 데이터
// ============================================
// duration이 서로 소수 관계에 가까울수록 자연스럽게 랜덤해 보임
const STAR_LAYERS: StarLayerConfig[] = [
  // 전체 영역 — 작은 별
  { starSize: '0.08vw', tileSize: '13vw 13vw', offset: '0vw 0vw',      duration: 2.5, delay: 0   },
  { starSize: '0.09vw', tileSize: '13vw 13vw', offset: '3.5vw 5.5vw',  duration: 3.8, delay: 0.7 },
  { starSize: '0.07vw', tileSize: '13vw 13vw', offset: '7vw 2.5vw',    duration: 3.1, delay: 1.5 },
  { starSize: '0.10vw', tileSize: '13vw 13vw', offset: '10vw 8vw',     duration: 4.3, delay: 2.3 },
  { starSize: '0.07vw', tileSize: '13vw 13vw', offset: '5vw 10vw',     duration: 2.9, delay: 3.1 },
  // 상단~중단 — 중간 별 (십자 빛줄기)
  { starSize: '0.11vw', tileSize: '15vw 15vw', offset: '4.5vw 3vw',   duration: 3.5, delay: 0.9, height: '70%', cross: true },
  { starSize: '0.10vw', tileSize: '16vw 16vw', offset: '12vw 9vw',    duration: 4.1, delay: 2.6, height: '65%', cross: true },
  { starSize: '0.12vw', tileSize: '14vw 14vw', offset: '7vw 12.5vw',  duration: 2.7, delay: 1.8, height: '75%', cross: true },
  // 상단 전용 — 큰 별 (드문드문, tileSize 크게, 십자 빛줄기)
  { starSize: '0.14vw', tileSize: '18vw 18vw', offset: '2vw 1.5vw',   duration: 3.3, delay: 0.4, height: '55%', cross: true },
  { starSize: '0.17vw', tileSize: '20vw 20vw', offset: '9vw 4vw',     duration: 4.7, delay: 1.2, height: '45%', cross: true },
  { starSize: '0.12vw', tileSize: '17vw 17vw', offset: '12.5vw 7vw',  duration: 3.9, delay: 2.1, height: '50%', cross: true },
];

// ============================================
// 정적 스타일
// ============================================
const styles = {
  layerBase: {
    position: 'absolute',
    inset: 0,
    // 가장자리로 갈수록 별이 부드럽게 사라지는 비네팅 효과
    maskImage: 'radial-gradient(ellipse 85% 90% at 50% 40%, black 45%, transparent 90%)',
    // opacity 애니메이션을 GPU 합성 레이어로 올려 메인 스레드 부담 제거
    willChange: 'opacity',
  } satisfies CSSProperties,
};

// ============================================
// 동적 스타일 함수
// ============================================
const getStarLayerStyle = ({ starSize, tileSize, offset, duration, delay, height, cross }: StarLayerConfig): CSSProperties => {
  let backgroundImage: string;
  let backgroundSize: string;
  let backgroundPosition: string;

  if (cross) {
    // 십자 빛줄기: 중앙 glow + 세로 arm + 가로 arm
    const glow     = `radial-gradient(${starSize} ${starSize} at 50% 50%, ${STAR_COLOR}, transparent)`;
    const vertical = `radial-gradient(calc(${starSize} * 0.35) calc(${starSize} * 3.5) at 50% 50%, ${STAR_COLOR}, transparent)`;
    const horiz    = `radial-gradient(calc(${starSize} * 3.5) calc(${starSize} * 0.35) at 50% 50%, ${STAR_COLOR}, transparent)`;
    backgroundImage    = [glow, vertical, horiz].join(', ');
    backgroundSize     = [tileSize, tileSize, tileSize].join(', ');
    backgroundPosition = [offset, offset, offset].join(', ');
  } else {
    // 부드러운 원형 glow: 중심에서 가장자리로 자연스럽게 페이드
    backgroundImage    = `radial-gradient(${starSize} ${starSize} at 50% 50%, ${STAR_COLOR}, transparent)`;
    backgroundSize     = tileSize;
    backgroundPosition = offset;
  }

  return {
    ...styles.layerBase,
    ...(height ? { bottom: 'auto', height } : {}),
    backgroundImage,
    backgroundSize,
    backgroundPosition,
    animation: `twinkle ${duration}s ease-in-out ${delay}s infinite`,
  };
};

// ============================================
// StarField 컴포넌트
// ============================================
// 레이어마다 다른 위치·주기로 opacity가 오르내려서
// 곳곳에서 별이 반짝이는 것처럼 보인다.
// ============================================
// props 없음 → 리렌더가 발생해도 StarField 자체는 다시 그리지 않음
const StarField = memo(function StarField() {
  return (
    <>
      {STAR_LAYERS.map((layer, i) => (
        <div key={i} style={getStarLayerStyle(layer)} />
      ))}
    </>
  );
});

export default StarField;
