import type { CSSProperties } from 'react';

// ============================================
// 타입 정의
// ============================================
type StarLayerConfig = {
  starSize: string; // 별 점 크기 (px)
  tileSize: string; // 패턴 반복 간격 (클수록 별이 드문드문)
  offset:   string; // backgroundPosition 오프셋 — 레이어마다 다른 위치에 별이 찍히게 함
  duration: number; // 반짝임 주기 (s) — 서로 소수 관계면 패턴이 오래 안 겹침
  delay:    number; // 반짝임 시작 딜레이 (s)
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
  { starSize: '1.2px', tileSize: '200px 200px', offset: '0px 0px',     duration: 2.5, delay: 0   },
  { starSize: '1.4px', tileSize: '200px 200px', offset: '55px 85px',   duration: 3.8, delay: 0.7 },
  { starSize: '1px',   tileSize: '200px 200px', offset: '110px 40px',  duration: 3.1, delay: 1.5 },
  { starSize: '1.5px', tileSize: '200px 200px', offset: '160px 130px', duration: 4.3, delay: 2.3 },
  { starSize: '1.1px', tileSize: '200px 200px', offset: '80px 165px',  duration: 2.9, delay: 3.1 },
];

// ============================================
// 정적 스타일
// ============================================
const styles = {
  layerBase: {
    position: 'absolute',
    inset: 0,
  } satisfies CSSProperties,
};

// ============================================
// 동적 스타일 함수
// ============================================
const getStarLayerStyle = ({ starSize, tileSize, offset, duration, delay }: StarLayerConfig): CSSProperties => ({
  ...styles.layerBase,
  backgroundImage:    `radial-gradient(${STAR_COLOR} ${starSize}, transparent ${starSize})`,
  backgroundSize:     tileSize,
  backgroundPosition: offset,
  animation:          `twinkle ${duration}s ease-in-out ${delay}s infinite`,
});

// ============================================
// StarField 컴포넌트
// ============================================
// 레이어마다 다른 위치·주기로 opacity가 오르내려서
// 곳곳에서 별이 반짝이는 것처럼 보인다.
// ============================================
export default function StarField() {
  return (
    <>
      {STAR_LAYERS.map((layer, i) => (
        <div key={i} style={getStarLayerStyle(layer)} />
      ))}
    </>
  );
}
