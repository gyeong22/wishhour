import { memo } from 'react';
import type { CSSProperties } from 'react';
import StarField from './StarField';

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
  /** 이 브레이크포인트 미만에서 숨김 — 미지정 시 항상 표시 */
  hideBelow?: 'md' | 'lg';
};

type LayerConfig = {
  buildings: BuildingData[];
  animation: string;
};

// ============================================
// hideBelow → Tailwind 클래스 변환
// ============================================
// 모바일에서도 데스크톱 레이아웃을 가로 스크롤로 보여주므로 모든 건물 항상 표시
const visibilityClass = (_hideBelow?: 'md' | 'lg') => '';

// ============================================
// 색상
// ============================================

/** 뒷·중간 레이어 건물 배경 그라디언트 */
const BUILDING_1 = 'linear-gradient(to bottom, #504478, #75698e)';
/** 앞 레이어 건물 배경 그라디언트 (더 진함) */
const BUILDING_2 = 'linear-gradient(to bottom, #373150, #494267)';

/** 뒷·중간 레이어 창문 색상 */
const WINDOW_1 = '#7e768a';
/** 앞 레이어 창문 색상 */
const WINDOW_2 = '#71688a';

// ============================================
// ✏️ 크기·속도 조절 — 여기서 수정하세요
// ============================================

/** 건물 상단 모서리 둥글기 */
const BUILDING_RADIUS = 'rounded-t-[0.2vw]';

/** 창문 기본 크기 (모든 건물 공통, vw 단위) */
const WIN_SIZE = '0.7vw';

/** 창문 높이/너비 비율 (창문이 이 배수만큼 세로로 김) */
const WINDOW_ASPECT_RATIO = 1.6;

/** 레이어 흔들림 애니메이션 지속 시간 */
const LAYER_ANIM_DURATION = '15s';
/** 레이어 흔들림 애니메이션 타이밍 함수 */
const LAYER_ANIM_EASING = 'ease-in-out';

// 반응형 CSS 변수 값
// --win-sz  : 창문 타일 크기 배율
// --win-gap : 창문 간격 배율
// --bld-w   : 건물 너비 배율
const SCALE = {
  /** 모바일 배율 */
  mobile:  { winSz: 3,   winGap: 0.7,  bldW: 2   },
  /** 태블릿 배율 (min-width: 768px) */
  tablet:  { winSz: 1.8, winGap: 0.85, bldW: 1.4 },
  /** 데스크톱 배율 (min-width: 1024px) */
  desktop: { winSz: 1,   winGap: 1,    bldW: 1   },
};

// ============================================
// 빌딩 레이어 데이터 (뒤 → 앞)
// ============================================

/** 뒷 레이어 — 창문 없는 실루엣 */
const backBuildings: BuildingData[] = [
  // ✅ 항상 표시
  { left: '5%',  width: '12%', height: '80%', color: BUILDING_1 },
  // 🖥️ 데스크톱만
  { left: '30%', width: '11%', height: '70%', color: BUILDING_1, hideBelow: 'lg' },
  // 📱 태블릿부터
  { left: '55%', width: '9%',  height: '75%', color: BUILDING_1, hideBelow: 'md' },
  // 🖥️ 데스크톱만
  { left: '78%', width: '10%', height: '68%', color: BUILDING_1, hideBelow: 'lg' },
];

/** 중간 레이어 — 창문 있는 중거리 빌딩 */
const midBuildings: BuildingData[] = [
  // ✅ 항상 표시
  {
    left: '10%', width: '12%', height: '70%', color: BUILDING_1,
    windows: { cols: 6, rows: 5, size: WIN_SIZE, gap: '0.9vw', color: WINDOW_1, top: '1.4vw', left: '1.8vw' },
  },
  // 🖥️ 데스크톱만
  {
    left: '0%', width: '10%', height: '73%', color: BUILDING_1,
    windows: { cols: 5, rows: 5, size: WIN_SIZE, gap: '0.9vw', color: WINDOW_1, top: '1.4vw', left: '2vw' },
    hideBelow: 'lg',
  },
  // 📱 태블릿부터
  {
    left: '33%', width: '11%', height: '84%', color: BUILDING_1,
    windows: { cols: 5, rows: 5, size: WIN_SIZE, gap: '0.8vw', color: WINDOW_1, top: '1.4vw', left: '3.2vw' },
    hideBelow: 'md',
  },
  // ✅ 항상 표시
  {
    left: '65.5%', width: '22%', height: '80%', color: BUILDING_1,
    windows: { cols: 5, rows: 7, size: WIN_SIZE, gap: '0.9vw', color: WINDOW_1, top: '2.5vw', left: '3.2vw' },
  },
  // 🖥️ 데스크톱만
  {
    left: '74%', width: '12%', height: '90%', color: BUILDING_1,
    windows: { cols: 5, rows: 5, size: WIN_SIZE, gap: '0.9vw', color: WINDOW_1, top: '1.4vw', left: '3.5vw' },
    hideBelow: 'lg',
  },
  // 📱 태블릿부터
  {
    right: '-1%', width: '7%', height: '79%', color: BUILDING_1,
    windows: { cols: 3, rows: 5, size: WIN_SIZE, gap: '0.9vw', color: WINDOW_1, top: '1.4vw', left: '2vw' },
    hideBelow: 'md',
  },
];

/** 앞 레이어 — 진한 빌딩, 가장 빠르게 이동 */
const frontBuildings: BuildingData[] = [
  // ✅ 항상 표시
  {
    left: '15.5%', width: '20%', height: '40%', color: BUILDING_2,
    windows:  { cols: 9, rows: 7,  size: WIN_SIZE, gap: '1vw', color: WINDOW_2, top: '1.7vw', left: '2vw' },
    topBlock: { width: '70%', height: '6%', offsetX: '0%', color: '#373150' },
  },
  // 📱 태블릿부터
  {
    left: '64%', width: '16%', height: '25%', color: BUILDING_2,
    windows:  { cols: 5, rows: 10, size: WIN_SIZE, gap: '1vw', color: WINDOW_2, top: '2.1vw', left: '3vw' },
    topBlock: { width: '90%', height: '8%', offsetX: '10%', color: '#373150' },
    hideBelow: 'md',
  },
];

/** 레이어 설정: 앞 레이어일수록 진폭 크고 속도 빠름 */
const LAYERS: LayerConfig[] = [
  { buildings: backBuildings,  animation: `swayBack  ${LAYER_ANIM_DURATION} ${LAYER_ANIM_EASING} infinite` },
  { buildings: midBuildings,   animation: `swayMid   ${LAYER_ANIM_DURATION} ${LAYER_ANIM_EASING} infinite` },
  { buildings: frontBuildings, animation: `swayFront ${LAYER_ANIM_DURATION} ${LAYER_ANIM_EASING} infinite` },
];

// ============================================
// 반응형 CSS 변수 주입
// ============================================
const SCALE_CSS = `
  :root { --win-sz: ${SCALE.mobile.winSz}; --win-gap: ${SCALE.mobile.winGap}; --bld-w: ${SCALE.mobile.bldW}; }
  @media (min-width: 768px) { :root { --win-sz: ${SCALE.tablet.winSz}; --win-gap: ${SCALE.tablet.winGap}; --bld-w: ${SCALE.tablet.bldW}; } }
  @media (min-width: 1024px) { :root { --win-sz: ${SCALE.desktop.winSz}; --win-gap: ${SCALE.desktop.winGap}; --bld-w: ${SCALE.desktop.bldW}; } }
`;

// ============================================
// 창문 그리드 → CSS background-image (SVG 패턴)
// backgroundSize에 var(--win-sz)를 적용하여 반응형 스케일
// ============================================
const getWindowBgStyle = (windows: WindowsConfig): CSSProperties => {
  const sizeF = parseFloat(windows.size);
  const gapF  = parseFloat(windows.gap);
  const cellH = sizeF * WINDOW_ASPECT_RATIO;
  const tileW = sizeF + gapF;
  const tileH = cellH + gapF;

  const wPct = ((sizeF / tileW) * 100).toFixed(2);
  const hPct = ((cellH / tileH) * 100).toFixed(2);

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">` +
    `<rect width="${wPct}" height="${hPct}" fill="${windows.color}"/></svg>`;

  const totalW = windows.cols * sizeF + (windows.cols - 1) * gapF;

  return {
    position: 'absolute',
    top:    windows.top,
    left:   windows.left,
    bottom: windows.top,
    width:  `calc(${totalW}vw * var(--win-sz))`,
    backgroundImage:    `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
    backgroundSize:     `calc((${windows.size} + ${windows.gap} * var(--win-gap)) * var(--win-sz)) calc((${windows.size} * ${WINDOW_ASPECT_RATIO} + ${windows.gap} * var(--win-gap)) * var(--win-sz))`,
    backgroundRepeat:   'repeat',
    backgroundPosition: '0 0',
  };
};

// ============================================
// 컴포넌트
// ============================================
const Building = memo(function Building({ data }: { data: BuildingData }) {
  return (
    <div
      className={`absolute bottom-0 overflow-hidden ${BUILDING_RADIUS} ${visibilityClass(data.hideBelow)}`}
      style={{
        left:       data.left,
        right:      data.right,
        width:      `calc(${data.width} * var(--bld-w))`,
        height:     data.height,
        background: data.color,
      }}
    >
      {data.topBlock && (
        <div
          className={`absolute bottom-full ${BUILDING_RADIUS}`}
          style={{
            left:       data.topBlock.offsetX,
            width:      data.topBlock.width,
            height:     data.topBlock.height,
            background: data.topBlock.color,
          }}
        />
      )}

      {data.windows && (
        <div style={getWindowBgStyle(data.windows)} />
      )}
    </div>
  );
});

const SwayingLayer = memo(function SwayingLayer({ buildings, animation }: LayerConfig) {
  return (
    <div className="absolute inset-0 will-change-transform" style={{ animation }}>
      {buildings.map((building, index) => (
        <Building key={index} data={building} />
      ))}
    </div>
  );
});

const CityBackground = memo(function CityBackground() {
  return (
    <div className="absolute inset-0 z-1 overflow-hidden">
      <style>{SCALE_CSS}</style>
      <StarField />

      {LAYERS.map((layer, i) => (
        <SwayingLayer key={i} {...layer} />
      ))}
    </div>
  );
});

export default CityBackground;
