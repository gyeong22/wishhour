import type { CSSProperties } from 'react';
import { DOT_WORLD_MAP_POINTS } from './dotWorldMapData';

// ============================================
// 디자인 토큰
// ============================================

const TOKENS = {
  color: {
    dot: 'rgba(255, 255, 255, 0.85)',
  },
  size: {
    dotRadius: 1.71,
    viewBox: '0 0 544 355',
  },
} as const;

// ============================================
// 정적 스타일
// ============================================

const styles = {
  svg: {
    width: '100%',
    height: 'auto',
    display: 'block',
  } satisfies CSSProperties,
} as const;

// ============================================
// DotWorldMap
// ============================================

/** WorldMap_Vector.svg 에서 추출한 2515개 점으로 구성된 세계 지도
 * @param width CSS width 값 (기본값: '100%')
 */
export default function DotWorldMap({ width = '100%' }: { width?: string }) {
  return (
    <svg
      viewBox={TOKENS.size.viewBox}
      preserveAspectRatio="xMidYMid meet"
      style={{ ...styles.svg, width }}
    >
      {DOT_WORLD_MAP_POINTS.map(([cx, cy], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={TOKENS.size.dotRadius}
          fill={TOKENS.color.dot}
        />
      ))}
    </svg>
  );
}
