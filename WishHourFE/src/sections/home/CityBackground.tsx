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
const visibilityClass = (hideBelow?: 'md' | 'lg') => {
  if (hideBelow === 'md') return 'hidden md:block';
  if (hideBelow === 'lg') return 'hidden lg:block';
  return '';
};

// ============================================
// 그라디언트 — 건물 배경색
// ============================================
const BUILDING_1 = 'linear-gradient(to bottom, #504478, #75698e)';
const BUILDING_2 = 'linear-gradient(to bottom, #373150, #494267)';

// 창문 색상
const WINDOW_1 = '#7e768a';
const WINDOW_2 = '#71688a';

// ============================================
// 빌딩 레이어 데이터 (뒤 → 앞)
// hideBelow를 추가/제거하면 반응형 표시를 쉽게 제어 가능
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
    windows: { cols: 6, rows: 5, size: '0.7vw', gap: '0.9vw', color: WINDOW_1, top: '1.4vw', left: '1.8vw' },
  },
  // 🖥️ 데스크톱만
  {
    left: '0%', width: '10%', height: '73%', color: BUILDING_1,
    windows: { cols: 5, rows: 5, size: '0.7vw', gap: '0.9vw', color: WINDOW_1, top: '1.4vw', left: '2vw' },
    hideBelow: 'lg',
  },
  // 📱 태블릿부터
  {
    left: '33%', width: '11%', height: '84%', color: BUILDING_1,
    windows: { cols: 5, rows: 5, size: '0.7vw', gap: '0.8vw', color: WINDOW_1, top: '1.4vw', left: '3.2vw' },
    hideBelow: 'md',
  },
  // ✅ 항상 표시
  {
    left: '65.5%', width: '22%', height: '80%', color: BUILDING_1,
    windows: { cols: 5, rows: 7, size: '0.7vw', gap: '0.9vw', color: WINDOW_1, top: '2.5vw', left: '3.2vw' },
  },
  // 🖥️ 데스크톱만
  {
    left: '74%', width: '12%', height: '90%', color: BUILDING_1,
    windows: { cols: 5, rows: 5, size: '0.7vw', gap: '0.9vw', color: WINDOW_1, top: '1.4vw', left: '3.5vw' },
    hideBelow: 'lg',
  },
  // 📱 태블릿부터
  {
    right: '-1%', width: '7%', height: '79%', color: BUILDING_1,
    windows: { cols: 3, rows: 5, size: '0.7vw', gap: '0.9vw', color: WINDOW_1, top: '1.4vw', left: '2vw' },
    hideBelow: 'md',
  },
];

/** 앞 레이어 — 진한 빌딩, 가장 빠르게 이동 */
const frontBuildings: BuildingData[] = [
  // ✅ 항상 표시
  {
    left: '15.5%', width: '20%', height: '40%', color: BUILDING_2,
    windows:  { cols: 9, rows: 7,  size: '0.7vw', gap: '1vw', color: WINDOW_2, top: '1.7vw', left: '2vw' },
    topBlock: { width: '70%', height: '6%', offsetX: '0%', color: '#373150' },
  },
  // 📱 태블릿부터
  {
    left: '64%', width: '16%', height: '25%', color: BUILDING_2,
    windows:  { cols: 5, rows: 10, size: '0.7vw', gap: '1vw', color: WINDOW_2, top: '2.1vw', left: '3vw' },
    topBlock: { width: '90%', height: '8%', offsetX: '10%', color: '#373150' },
    hideBelow: 'md',
  },
];

/** 레이어 설정: 앞 레이어일수록 진폭 크고 속도 빠름 */
const LAYERS: LayerConfig[] = [
  { buildings: backBuildings,  animation: 'swayBack  15s ease-in-out infinite' },
  { buildings: midBuildings,   animation: 'swayMid   15s ease-in-out infinite' },
  { buildings: frontBuildings, animation: 'swayFront 15s ease-in-out infinite' },
];

// ============================================
// 반응형 스케일 — 모바일 퍼스트
// --win-sz  : 창문 타일 크기   (모바일 ×3 / 태블릿 ×1.8 / 데스크톱 ×1)
// --win-gap : 창문 간격 배율   (모바일 ×0.7 / 태블릿 ×0.85 / 데스크톱 ×1)
// --bld-w   : 건물 너비 배율   (모바일 ×2 / 태블릿 ×1.4 / 데스크톱 ×1)
// ============================================
const SCALE_CSS = `
  :root { --win-sz: 3; --win-gap: 0.7; --bld-w: 2; }
  @media (min-width: 768px) { :root { --win-sz: 1.8; --win-gap: 0.85; --bld-w: 1.4; } }
  @media (min-width: 1024px) { :root { --win-sz: 1; --win-gap: 1; --bld-w: 1; } }
`;

// ============================================
// 창문 그리드 → CSS background-image (SVG 패턴)
// backgroundSize에 var(--win-sz)를 적용하여 반응형 스케일
// ============================================
const getWindowBgStyle = (windows: WindowsConfig): CSSProperties => {
  const sizeF = parseFloat(windows.size);
  const gapF  = parseFloat(windows.gap);
  const cellH = sizeF * 1.6;
  const tileW = sizeF + gapF;
  const tileH = cellH + gapF;

  const wPct = ((sizeF / tileW) * 100).toFixed(2);
  const hPct = ((cellH / tileH) * 100).toFixed(2);

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">` +
    `<rect width="${wPct}" height="${hPct}" fill="${windows.color}"/></svg>`;

  const totalW = windows.cols * sizeF + (windows.cols - 1) * gapF;

  // 위치·영역은 데스크톱 기준 고정, 타일 크기만 --win-sz로 스케일
  // → 모바일에서 타일이 커지면 개수가 자연스럽게 줄어듦
  return {
    position: 'absolute',
    top:    windows.top,
    left:   windows.left,
    bottom: windows.top,
    width:  `calc(${totalW}vw * var(--win-sz))`,
    backgroundImage:    `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
    backgroundSize:     `calc((${windows.size} + ${windows.gap} * var(--win-gap)) * var(--win-sz)) calc((${windows.size} * 1.6 + ${windows.gap} * var(--win-gap)) * var(--win-sz))`,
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
      className={`absolute bottom-0 overflow-hidden rounded-t-[0.2vw] ${visibilityClass(data.hideBelow)}`}
      style={{
        left: data.left,
        right: data.right,
        width: `calc(${data.width} * var(--bld-w))`,
        height: data.height,
        background: data.color,
      }}
    >
      {data.topBlock && (
        <div
          className="absolute bottom-full rounded-t-[0.2vw]"
          style={{
            left: data.topBlock.offsetX,
            width: data.topBlock.width,
            height: data.topBlock.height,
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