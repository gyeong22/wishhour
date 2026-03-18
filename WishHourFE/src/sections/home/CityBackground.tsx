import type { CSSProperties } from 'react';

// ============================================
// 디자인 토큰
// ============================================
const TOKENS = {
  color: {
    building1Top:    '#504478',
    building1Bottom: '#75698e',
    building2Top:    '#373150',
    building2Bottom: '#494267',
    window1: '#7e768a',
    window2: '#71688a',
    star:    'rgba(255,255,255,0.8)',
  },
  borderRadius: {
    building: '0.2vw 0.2vw 0 0',
  },
  animation: {
    back:  'swayBack  15s ease-in-out infinite',
    mid:   'swayMid   15s ease-in-out infinite',
    front: 'swayFront 15s ease-in-out infinite',
  },
} as const;

// 그라디언트는 토큰에서 조합
const BUILDING_1 = `linear-gradient(to bottom, ${TOKENS.color.building1Top}, ${TOKENS.color.building1Bottom})`;
const BUILDING_2 = `linear-gradient(to bottom, ${TOKENS.color.building2Top}, ${TOKENS.color.building2Bottom})`;

// ============================================
// 별 레이어 데이터
// ============================================
// 레이어마다 별 크기·밀도·이동 방향·속도를 다르게 줘서
// 하늘 위를 별들이 제각각 움직이는 것처럼 보이게 한다.
// ============================================
type StarLayerConfig = {
  starSize: string; // 별 점 크기 (px)
  tileSize: string; // 패턴 반복 간격 (클수록 별이 드문드문)
  offset:   string; // backgroundPosition 오프셋 — 레이어마다 다른 위치에 별이 찍히게 함
  duration: number; // 반짝임 주기 (s) — 서로 소수 관계면 패턴이 오래 안 겹침
  delay:    number; // 반짝임 시작 딜레이 (s)
};

// duration이 서로 소수 관계에 가까울수록 자연스럽게 랜덤해 보임
const STAR_LAYERS: StarLayerConfig[] = [
  { starSize: '1.2px', tileSize: '200px 200px', offset: '0px 0px',     duration: 2.5, delay: 0   },
  { starSize: '1.4px', tileSize: '200px 200px', offset: '55px 85px',   duration: 3.8, delay: 0.7 },
  { starSize: '1px',   tileSize: '200px 200px', offset: '110px 40px',  duration: 3.1, delay: 1.5 },
  { starSize: '1.5px', tileSize: '200px 200px', offset: '160px 130px', duration: 4.3, delay: 2.3 },
  { starSize: '1.1px', tileSize: '200px 200px', offset: '80px 165px',  duration: 2.9, delay: 3.1 },
];

// ============================================
// 타입 정의
// ============================================
type WindowsConfig = {
  cols:  number;
  rows:  number;
  size:  string;
  gap:   string;
  color: string;
  top:   string;
  left:  string;
};

type TopBlockConfig = {
  width:   string;
  height:  string;
  offsetX: string;
  color:   string;
};

type BuildingData = {
  left?:     string;
  right?:    string;
  width:     string;
  height:    string;
  color:     string;
  windows?:  WindowsConfig;
  topBlock?: TopBlockConfig;
};

type LayerConfig = {
  buildings: BuildingData[];
  animation: string;
};

// ============================================
// 빌딩 레이어 데이터 (뒤 → 앞 순서)
// ============================================

/** 뒷 레이어 — 창문 없는 실루엣, 가장 느리게 이동 */
const backBuildings: BuildingData[] = [
  { left: '5%',  width: '12%', height: '80%', color: BUILDING_1 },
  { left: '30%', width: '11%', height: '70%', color: BUILDING_1 },
  { left: '55%', width: '9%',  height: '75%', color: BUILDING_1 },
  { left: '78%', width: '10%', height: '68%', color: BUILDING_1 },
];

/** 중간 레이어 — 창문 있는 중거리 빌딩 */
const midBuildings: BuildingData[] = [
  {
    left: '10%', width: '12%', height: '70%', color: BUILDING_1,
    windows: { cols: 6, rows: 5, size: '0.7vw', gap: '0.9vw', color: TOKENS.color.window1, top: '1.4vw', left: '1.8vw' },
  },
  {
    left: '0%', width: '10%', height: '73%', color: BUILDING_1,
    windows: { cols: 5, rows: 5, size: '0.7vw', gap: '0.9vw', color: TOKENS.color.window1, top: '1.4vw', left: '2vw' },
  },
  {
    left: '33%', width: '11%', height: '84%', color: BUILDING_1,
    windows: { cols: 5, rows: 5, size: '0.7vw', gap: '0.8vw', color: TOKENS.color.window1, top: '1.4vw', left: '3.2vw' },
  },
  {
    left: '65.5%', width: '22%', height: '80%', color: BUILDING_1,
    windows: { cols: 5, rows: 7, size: '0.7vw', gap: '0.9vw', color: TOKENS.color.window1, top: '2.5vw', left: '3.2vw' },
  },
  {
    left: '74%', width: '12%', height: '90%', color: BUILDING_1,
    windows: { cols: 5, rows: 5, size: '0.7vw', gap: '0.9vw', color: TOKENS.color.window1, top: '1.4vw', left: '3.5vw' },
  },
  {
    right: '-1%', width: '7%', height: '79%', color: BUILDING_1,
    windows: { cols: 3, rows: 5, size: '0.7vw', gap: '0.9vw', color: TOKENS.color.window1, top: '1.4vw', left: '2vw' },
  },
];

/** 앞 레이어 — 진한 빌딩(BUILDING_2), 가장 빠르게 이동, 가장 위에 렌더링 */
const frontBuildings: BuildingData[] = [
  {
    left: '15.5%', width: '20%', height: '40%', color: BUILDING_2,
    windows:  { cols: 9, rows: 7,  size: '0.7vw', gap: '1vw', color: TOKENS.color.window2, top: '1.7vw', left: '2vw' },
    topBlock: { width: '70%', height: '6%', offsetX: '0%',  color: TOKENS.color.building2Top },
  },
  {
    left: '64%', width: '16%', height: '25%', color: BUILDING_2,
    windows:  { cols: 5, rows: 10, size: '0.7vw', gap: '1vw', color: TOKENS.color.window2, top: '2.1vw', left: '3vw' },
    topBlock: { width: '90%', height: '8%', offsetX: '10%', color: TOKENS.color.building2Top },
  },
];

/** 레이어 설정: 앞 레이어일수록 진폭 크고 속도 빠름 */
const LAYERS: LayerConfig[] = [
  { buildings: backBuildings,  animation: TOKENS.animation.back },
  { buildings: midBuildings,   animation: TOKENS.animation.mid },
  { buildings: frontBuildings, animation: TOKENS.animation.front },
];

// ============================================
// 정적 스타일
// ============================================
const styles = {
  container: {
    position: 'absolute',
    inset: 0,
    zIndex: 1,
    overflow: 'hidden',
  } satisfies CSSProperties,

  starLayerBase: {
    position: 'absolute',
    inset: 0,
  } satisfies CSSProperties,

  swayingLayerBase: {
    position: 'absolute',
    inset: 0,
  } satisfies CSSProperties,

  buildingBase: {
    position: 'absolute',
    bottom: 0,
    borderRadius: TOKENS.borderRadius.building,
  } satisfies CSSProperties,

  topBlockBase: {
    position: 'absolute',
    bottom: '100%',
    borderRadius: TOKENS.borderRadius.building,
  } satisfies CSSProperties,

  windowGridBase: {
    position: 'absolute',
    display: 'grid',
    alignContent: 'start',
    overflow: 'hidden',
  } satisfies CSSProperties,
};

// ============================================
// 동적 스타일 함수
// ============================================
const getStarLayerStyle = ({ starSize, tileSize, offset, duration, delay }: StarLayerConfig): CSSProperties => ({
  ...styles.starLayerBase,
  backgroundImage:    `radial-gradient(${TOKENS.color.star} ${starSize}, transparent ${starSize})`,
  backgroundSize:     tileSize,
  backgroundPosition: offset,
  animation:          `twinkle ${duration}s ease-in-out ${delay}s infinite`,
});

const getSwayingLayerStyle = (animation: string): CSSProperties => ({
  ...styles.swayingLayerBase,
  animation,
});

const getBuildingStyle = (data: BuildingData): CSSProperties => ({
  ...styles.buildingBase,
  left:       data.left,
  right:      data.right,
  width:      data.width,
  height:     data.height,
  background: data.color,
});

const getTopBlockStyle = (topBlock: TopBlockConfig): CSSProperties => ({
  ...styles.topBlockBase,
  left:       topBlock.offsetX,
  width:      topBlock.width,
  height:     topBlock.height,
  background: topBlock.color,
});

const getWindowGridStyle = (windows: WindowsConfig): CSSProperties => ({
  ...styles.windowGridBase,
  top:                 windows.top,
  left:                windows.left,
  bottom:              windows.top,
  gridTemplateColumns: `repeat(${windows.cols}, ${windows.size})`,
  gridAutoRows:        `calc(${windows.size} * 1.6)`,
  gap:                 windows.gap,
});

const getWindowCellStyle = (windows: WindowsConfig): CSSProperties => ({
  width:      windows.size,
  height:     `calc(${windows.size} * 1.6)`,
  background: windows.color,
});

// ============================================
// 컴포넌트
// ============================================
function Building({ data }: { data: BuildingData }) {
  return (
    <div style={getBuildingStyle(data)}>
      {data.topBlock && (
        <div style={getTopBlockStyle(data.topBlock)} />
      )}

      {data.windows && (
        <div style={getWindowGridStyle(data.windows)}>
          {Array.from({ length: data.windows.cols * 30 }).map((_, index) => (
            <div key={index} style={getWindowCellStyle(data.windows!)} />
          ))}
        </div>
      )}
    </div>
  );
}

function SwayingLayer({ buildings, animation }: LayerConfig) {
  return (
    <div style={getSwayingLayerStyle(animation)}>
      {buildings.map((building, index) => (
        <Building key={index} data={building} />
      ))}
    </div>
  );
}

export default function CityBackground() {
  return (
    <div style={styles.container}>
      {/* 별 레이어 — 각각 다른 방향/속도로 드리프트해서 별이 이동하는 것처럼 보임 */}
      {STAR_LAYERS.map((layer, i) => (
        <div key={i} style={getStarLayerStyle(layer)} />
      ))}

      {/* 빌딩 레이어 — 뒤에서 앞 순서, 앞일수록 진폭 크고 빠름 */}
      {LAYERS.map((layer, i) => (
        <SwayingLayer key={i} {...layer} />
      ))}
    </div>
  );
}