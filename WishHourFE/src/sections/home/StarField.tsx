import { memo } from 'react';
import type { CSSProperties } from 'react';

// ============================================
// 반응형 별 크기 스케일 — 모바일 퍼스트
// 모바일: ×3 / 태블릿: ×1.8 / 데스크톱: ×1
// ============================================
const RESPONSIVE_CSS = `
  :root { --star-sz: 3; }
  @media (min-width: 768px) { :root { --star-sz: 1.8; } }
  @media (min-width: 1024px) { :root { --star-sz: 1; } }
`;

const STAR_COLOR = 'rgba(255,255,255,0.8)';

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
// 반응형 별 크기 — calc(base * var(--star-sz))
// ============================================
const sz = (base: string) => `calc(${base} * var(--star-sz))`;

function buildRoundGradients(stars: Star[], size: string): string {
  const s = sz(size);
  return stars
    .map(({ x, y }) => `radial-gradient(${s} ${s} at ${x.toFixed(2)}% ${y.toFixed(2)}%, ${STAR_COLOR}, transparent)`)
    .join(', ');
}

function buildCrossGradients(stars: Star[], size: string): string {
  const s = sz(size);
  return stars
    .flatMap(({ x, y }) => {
      const pos = `${x.toFixed(2)}% ${y.toFixed(2)}%`;
      return [
        `radial-gradient(${s} ${s} at ${pos}, ${STAR_COLOR}, transparent)`,
        `radial-gradient(calc(${s} * 0.35) calc(${s} * 3.5) at ${pos}, ${STAR_COLOR}, transparent)`,
        `radial-gradient(calc(${s} * 3.5) calc(${s} * 0.35) at ${pos}, ${STAR_COLOR}, transparent)`,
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
  // 전체 영역 — 작은 원형 별 (2개 레이어, 서로 다른 타이밍)
  {
    backgroundImage: buildRoundGradients(generateStars(55, 1001), '0.08vw'),
    duration: 2.5, delay: 0,
  },
  {
    backgroundImage: buildRoundGradients(generateStars(55, 2002), '0.09vw'),
    duration: 3.8, delay: 0.7,
  },
  {
    backgroundImage: buildRoundGradients(generateStars(45, 3003), '0.07vw'),
    duration: 3.1, delay: 1.5,
  },
  // 상단~중단 — 중간 십자 별
  {
    backgroundImage: buildCrossGradients(generateStars(18, 4004, 70), '0.08vw'),
    duration: 3.5, delay: 0.9, height: '70%',
  },
  {
    backgroundImage: buildCrossGradients(generateStars(14, 5005, 65), '0.09vw'),
    duration: 2.7, delay: 1.8, height: '75%',
  },
  // 상단 전용 — 큰 십자 별 (드문드문)
  {
    backgroundImage: buildCrossGradients(generateStars(8, 6006, 55), '0.11vw'),
    duration: 3.3, delay: 0.4, height: '55%',
  },
  {
    backgroundImage: buildCrossGradients(generateStars(6, 7007, 45), '0.13vw'),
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