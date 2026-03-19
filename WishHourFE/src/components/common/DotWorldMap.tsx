import { memo } from 'react';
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
    dotRadius: 1.1,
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
// 2515개 circle → 단일 <path> (모듈 로드 시 1회만 계산)
// DOM 노드 2515개 → 1개로 줄여 렌더링 부담 제거
// ============================================
const r = TOKENS.size.dotRadius;
const DOT_PATH_D = DOT_WORLD_MAP_POINTS.map(
  ([cx, cy]) =>
    `M${cx - r},${cy}a${r},${r},0,1,0,${r * 2},0a${r},${r},0,1,0,${-(r * 2)},0`,
).join('');

// ============================================
// DotWorldMap
// ============================================

/** WorldMap_Vector.svg 에서 추출한 2515개 점으로 구성된 세계 지도
 * @param width CSS width 값 (기본값: '100%')
 */
const DotWorldMap = memo(function DotWorldMap({ width = '100%' }: { width?: string }) {
  return (
    <svg
      viewBox={TOKENS.size.viewBox}
      preserveAspectRatio="xMidYMid meet"
      style={{ ...styles.svg, width }}
    >
      <path d={DOT_PATH_D} fill={TOKENS.color.dot} />
    </svg>
  );
});

export default DotWorldMap;
