import { memo } from 'react';
import type { CSSProperties } from 'react';

// ============================================
// 반응형 별 크기 — 절대 vw 크기로 지정 (서브픽셀 방지)
// 모바일: 0.4vw(≈1.5px) / 태블릿: 0.22vw / 데스크톱: 0.1vw
// ============================================
const RESPONSIVE_CSS = `
  :root { --star-sz: 0.4vw; --cross-alpha: 0.4; }
  @media (min-width: 768px) { :root { --star-sz: 0.22vw; --cross-alpha: 0.6; } }
  @media (min-width: 1024px) { :root { --star-sz: 0.1vw; --cross-alpha: 0.8; } }
`;

const STAR_COLOR = 'rgba(255,255,255,0.8)';
const CROSS_COLOR = 'rgba(255,255,255,var(--cross-alpha))';

// ============================================
// 결정적 난수 생성기 — 매 렌더마다 동일한 별 위치 보장
// ============================================
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

type Star = { x: number; y: number };

function generateStars(count: number, seed: number, maxY = 100): Star[] {
  const rng = seededRandom(seed);
  return Array.from({ length: count }, () => ({
    x: rng() * 100,
    y: rng() * maxY,
  }));
}

// ============================================
// 반응형 별 크기 — var(--star-sz) 기반 배율
// ============================================
const sz = (multiplier = 1) =>
  multiplier === 1 ? 'var(--star-sz)' : `calc(var(--star-sz) * ${multiplier})`;

// 팔 너비: 최솟값 1px 보장 (서브픽셀 렌더링 깨짐 방지)
const armThin = (multiplier = 1) =>
  `max(1px, calc(var(--star-sz) * ${multiplier}))`;

function buildRoundGradients(stars: Star[], sizeMultiplier = 1): string {
  const s = sz(sizeMultiplier);
  return stars
    .map(({ x, y }) => `radial-gradient(${s} ${s} at ${x.toFixed(2)}% ${y.toFixed(2)}%, ${STAR_COLOR}, transparent)`)
    .join(', ');
}

function buildCrossGradients(stars: Star[], sizeMultiplier = 1): string {
  // 팔 길이:두께 = 3:0.6 (5:1 비율) — 너무 극단적이면 gradient가 뭉개짐
  const armLen = sz(sizeMultiplier * 3);
  const core = sz(sizeMultiplier * 1.2);
  const thin = armThin(sizeMultiplier * 0.35);
  return stars
    .flatMap(({ x, y }) => {
      const pos = `${x.toFixed(2)}% ${y.toFixed(2)}%`;
      return [
        `radial-gradient(${core} ${core} at ${pos}, ${CROSS_COLOR}, transparent)`,
        // 팔 중간까지 선명하게 유지 후 투명으로 페이드
        `radial-gradient(${thin} ${armLen} at ${pos}, ${CROSS_COLOR} 10%, transparent)`,
        `radial-gradient(${armLen} ${thin} at ${pos}, ${CROSS_COLOR} 10%, transparent)`,
      ];
    })
    .join(', ');
}

// ============================================
// 레이어 정의 — 랜덤 위치, 타일링 없음
// ============================================
type LayerConfig = {
  backgroundImage: string;
  duration: number;
  delay: number;
  height?: string;
};

const LAYERS: LayerConfig[] = [
  // 전체 영역 — 작은 원형 별 (3개 레이어, 서로 다른 타이밍)
  {
    backgroundImage: buildRoundGradients(generateStars(55, 1001), 1.0),
    duration: 2.5, delay: 0,
  },
  {
    backgroundImage: buildRoundGradients(generateStars(55, 2002), 1.1),
    duration: 3.8, delay: 0.7,
  },
  {
    backgroundImage: buildRoundGradients(generateStars(45, 3003), 0.85),
    duration: 3.1, delay: 1.5,
  },
  // 상단~중단 — 중간 십자 별
  {
    backgroundImage: buildCrossGradients(generateStars(18, 4004, 70), 1.0),
    duration: 3.5, delay: 0.9, height: '70%',
  },
  {
    backgroundImage: buildCrossGradients(generateStars(14, 5005, 65), 1.1),
    duration: 2.7, delay: 1.8, height: '75%',
  },
  // 상단 전용 — 큰 십자 별 (드문드문)
  {
    backgroundImage: buildCrossGradients(generateStars(8, 6006, 55), 1.3),
    duration: 3.3, delay: 0.4, height: '55%',
  },
  {
    backgroundImage: buildCrossGradients(generateStars(6, 7007, 45), 1.6),
    duration: 4.7, delay: 1.2, height: '45%',
  },
];

// ============================================
// 정적 베이스 스타일
// ============================================
const layerBase: CSSProperties = {
  position: 'absolute',
  inset: 0,
  backgroundRepeat: 'no-repeat',
  backgroundSize: '100% 100%',
  maskImage: 'radial-gradient(ellipse 85% 90% at 50% 40%, black 45%, transparent 90%)',
  willChange: 'opacity',
};

function getLayerStyle({ backgroundImage, duration, delay, height }: LayerConfig): CSSProperties {
  return {
    ...layerBase,
    ...(height ? { bottom: 'auto', height } : {}),
    backgroundImage,
    animation: `twinkle ${duration}s ease-in-out ${delay}s infinite`,
  };
}

// ============================================
// StarField 컴포넌트
// ============================================
const StarField = memo(function StarField() {
  return (
    <>
      <style>{RESPONSIVE_CSS}</style>
      {LAYERS.map((layer, i) => (
        <div key={i} style={getLayerStyle(layer)} />
      ))}
    </>
  );
});

export default StarField;