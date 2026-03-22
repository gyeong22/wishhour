import { memo } from 'react';
import type { CSSProperties } from 'react';
import StarField from './StarField';

// ============================================
// 타입 정의
// ============================================
/** 창문 브레이크포인트별 오버라이드 */
type WindowsOverride = {
  cols?: number;
  rows?: number;
  size?: string;
  gap?:  string;
  top?:  string;
  left?: string;
};

type WindowsConfig = {
  cols:  number;
  rows:  number;
  size:  string;
  gap:   string;
  color: string;
  top:   string;
  left:  string;
  /** 모바일(~767px) 창문 크기·위치 오버라이드 */
  sm?: WindowsOverride;
  /** 태블릿(768px+) 창문 크기·위치 오버라이드 */
  md?: WindowsOverride;
  /** 데스크톱(1024px+) 창문 크기·위치 오버라이드 */
  lg?: WindowsOverride;
};

/** topBlock 브레이크포인트별 오버라이드 */
type TopBlockOverride = {
  width?:   string;
  height?:  string;
  offsetX?: string;
  color?:   string;
};

type TopBlockConfig = {
  width:   string;
  height:  string;
  offsetX: string;
  color:   string;
  /** 모바일(~767px) 오버라이드 */
  sm?: TopBlockOverride;
  /** 태블릿(768px+) 오버라이드 */
  md?: TopBlockOverride;
  /** 데스크톱(1024px+) 오버라이드 */
  lg?: TopBlockOverride;
};

/** 브레이크포인트별 위치·크기 오버라이드 */
type ResponsiveOverride = {
  left?:   string;
  right?:  string;
  width?:  string;
  height?: string;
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
  /** 모바일(~767px) 위치·크기 오버라이드 */
  sm?: ResponsiveOverride;
  /** 태블릿(768px+) 위치·크기 오버라이드 */
  md?: ResponsiveOverride;
  /** 데스크톱(1024px+) 위치·크기 오버라이드 */
  lg?: ResponsiveOverride;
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

/** 창문 기본 크기 — 모바일 */
const WIN_SIZE_SM = '1.8vw';
/** 창문 기본 크기 — 태블릿 */
const WIN_SIZE_MD = '1.26vw';
/** 창문 기본 크기 — 데스크톱 */
const WIN_SIZE_LG = '0.7vw';

/** 창문 높이/너비 비율 (창문이 이 배수만큼 세로로 김) */
const WINDOW_ASPECT_RATIO = 1.6;

/** 레이어 흔들림 애니메이션 지속 시간 */
const LAYER_ANIM_DURATION = '15s';
/** 레이어 흔들림 애니메이션 타이밍 함수 */
const LAYER_ANIM_EASING = 'ease-in-out';

// 반응형 CSS 변수 값
// --win-sz  : 창문 타일 크기 배율
// --win-gap : 창문 간격 배율
const SCALE = {
  /** 모바일 배율 */
  mobile:  { winSz: 3,   winGap: 0.7  },
  /** 태블릿 배율 (min-width: 768px) */
  tablet:  { winSz: 1.8, winGap: 0.85 },
  /** 데스크톱 배율 (min-width: 1024px) */
  desktop: { winSz: 1,   winGap: 1    },
};

// ============================================
// 빌딩 레이어 데이터 (뒤 → 앞)
// ============================================

/** 뒷 레이어 — 창문 없는 실루엣 */
const backBuildings: BuildingData[] = [
  // ✅ 항상 표시
  {
    left: '5%', width: '12%', height: '80%', color: BUILDING_1,
    sm: { left: '14%',  width: '20%', height: '40%' },
    md: { left: '10%',  width: '16%', height: '52%' },
    lg: { left: '5%',  width: '12%', height: '80%' },
  },
  // 📱 데스크탑부터
  {
    left: '30%', width: '11%', height: '70%', color: BUILDING_1,
    sm: { left: '33%', width: '0%', height: '45%' }, // 모바일에서 안보임
    md: { left: '30%', width: '0%', height: '70%' }, // 태블릿에서 안보임
    lg: { left: '30%', width: '11%', height: '70%' },
  },
  // 📱 태블릿부터
  {
    left: '55%', width: '9%', height: '75%', color: BUILDING_1,
    sm: { left: '33%', width: '0%', height: '45%' }, // 모바일에서 안보임
    md: { left: '42%', width: '9%',  height: '55%' },
    lg: { left: '55%', width: '9%',  height: '75%' },
  },
  // 📱 데스크탑부터
  {
    left: '78%', width: '10%', height: '68%', color: BUILDING_1,
    sm: { left: '33%', width: '0%', height: '45%' }, // 모바일에서 안보임
    md: { left: '78%', width: '0%', height: '68%' }, // 태블릿에서 안보임
    lg: { left: '78%', width: '10%', height: '68%' },
  },
];

/** 중간 레이어 — 창문 있는 중거리 빌딩 */
const midBuildings: BuildingData[] = [
  // ✅ 항상 표시
  {
    left: '10%', width: '12%', height: '70%', color: BUILDING_1,
    windows: { cols: 6, rows: 5, size: WIN_SIZE_LG, gap: '0.9vw', color: WINDOW_1, top: '1.4vw', left: '1.8vw',
      sm: { cols: 4, rows: 5, size: WIN_SIZE_SM, gap: '2.3vw', top: '3.5vw', left: '4vw' },
      md: { cols: 5, rows: 7, size: WIN_SIZE_MD, gap: '1.3vw', top: '3vw', left: '3vw' },
      lg: { cols: 6, rows: 5, size: WIN_SIZE_LG, gap: '0.9vw', top: '1.4vw', left: '1.8vw' },
    },
    sm: { left: '7%', width: '22%', height: '36%' },
    md: { left: '3%', width: '17%', height: '40%' },
    lg: { left: '10%', width: '12%', height: '70%' },
  },
  // 📱 태블릿부터
  {
    left: '0%', width: '10%', height: '73%', color: BUILDING_1,
    windows: { cols: 5, rows: 5, size: WIN_SIZE_LG, gap: '0.9vw', color: WINDOW_1, top: '1.4vw', left: '2vw',
      sm: { cols: 0, rows: 7, size: WIN_SIZE_SM, gap: '2.3vw', top: '3.5vw', left: '3vw' },
      md: { cols: 5, rows: 7, size: WIN_SIZE_MD, gap: '1.3vw', top: '3vw', left: '3vw' },
      lg: { cols: 5, rows: 5, size: WIN_SIZE_LG, gap: '0.9vw', top: '1.4vw', left: '2vw' },
    },
    sm: { left: '33%', width: '0%', height: '45%' }, // 모바일에서 안보임
    md: { left: '6%', width: '17%', height: '50%' },
    lg: { left: '0%', width: '10%', height: '73%' },
  },
  // 📱 태블릿부터
  {
    left: '33%', width: '11%', height: '84%', color: BUILDING_1,
    windows: { cols: 5, rows: 5, size: WIN_SIZE_LG, gap: '0.8vw', color: WINDOW_1, top: '1.4vw', left: '3.2vw',
      sm: { cols: 0, rows: 7, size: WIN_SIZE_SM, gap: '2.3vw', top: '3.5vw', left: '3vw' },
      md: { cols: 5, rows: 7, size: WIN_SIZE_MD, gap: '1.3vw', top: '3vw', left: '3vw' },
      lg: { cols: 5, rows: 5, size: WIN_SIZE_LG, gap: '0.8vw', top: '1.4vw', left: '3.2vw' },
    },
    sm: { left: '33%', width: '0%', height: '45%' }, // 모바일에서 안보임
    md: { left: '33%', width: '16%', height: '60%' },
    lg: { left: '33%', width: '11%', height: '84%' },
  },
  // 📱 태블릿부터
  {
    left: '65.5%', width: '22%', height: '80%', color: BUILDING_1,
    windows: { cols: 0, rows: 7, size: WIN_SIZE_LG, gap: '0.9vw', color: WINDOW_1, top: '2.5vw', left: '3.2vw',
      sm: { cols: 0, rows: 7, size: WIN_SIZE_SM, gap: '2.3vw', top: '3.5vw', left: '3vw' }, // 창문없는 실루엣
      md: { cols: 6, rows: 7, size: WIN_SIZE_MD, gap: '1.5vw', top: '3vw', left: '3vw' },
      lg: { cols: 5, rows: 7, size: WIN_SIZE_LG, gap: '0.9vw', top: '2.5vw', left: '3.2vw' },
    },
    sm: { left: '80.5%', width: '14%', height: '45%' },
    md: { left: '65.5%', width: '31%', height: '70%' },
    lg: { left: '65.5%', width: '22%', height: '80%' },
  },
  // ✅ 항상 표시
  {
    left: '74%', width: '12%', height: '90%', color: BUILDING_1,
    windows: { cols: 5, rows: 5, size: WIN_SIZE_LG, gap: '0.9vw', color: WINDOW_1, top: '1.4vw', left: '3.5vw',
      sm: { cols: 5, rows: 7, size: WIN_SIZE_SM, gap: '2.3vw', top: '3.5vw', left: '3vw' },
      md: { cols: 6, rows: 7, size: WIN_SIZE_MD, gap: '1.5vw', top: '3vw', left: '3vw' },
      lg: { cols: 5, rows: 5, size: WIN_SIZE_LG, gap: '0.9vw', top: '1.4vw', left: '3.5vw' },
    },
    sm: { left: '60%', width: '30%', height: '50%' },
    md: { left: '76%', width: '23%', height: '48%' },
    lg: { left: '74%', width: '12%', height: '90%' },
  },
  // ✅ 항상 표시
  {
    right: '-1%', width: '7%', height: '79%', color: BUILDING_1,
    windows: { cols: 3, rows: 5, size: WIN_SIZE_LG, gap: '0.9vw', color: WINDOW_1, top: '1.4vw', left: '2vw',
      sm: { cols: 4, rows: 7, size: WIN_SIZE_SM, gap: '2.3vw', top: '3.5vw', left: '3vw' },
      md: { cols: 6, rows: 7, size: WIN_SIZE_MD, gap: '1.5vw', top: '3vw', left: '3vw' },
      lg: { cols: 3, rows: 5, size: WIN_SIZE_LG, gap: '0.9vw', top: '1.4vw', left: '2vw' },
    },
    sm: { left: '74%', width: '26%', height: '30%' },
    md: { right: '10%', width: '22%', height: '35%' },
    lg: { right: '-1%', width: '7%', height: '79%' },
  },
];

/** 앞 레이어 — 진한 빌딩 */
const frontBuildings: BuildingData[] = [
  // ✅ 항상 표시
  {
    left: '15.5%', width: '20%', height: '40%', color: BUILDING_2,
    windows:  { cols: 9, rows: 7,  size: WIN_SIZE_LG, gap: '1vw', color: WINDOW_2, top: '1.7vw', left: '2vw',
      sm: { cols: 4, rows: 7, size: WIN_SIZE_SM, gap: '2.3vw', top: '3.5vw', left: '5vw' },
      md: { cols: 6, rows: 7, size: WIN_SIZE_MD, gap: '1.5vw', top: '3vw', left: '3vw' },
      lg: { cols: 9, rows: 7, size: WIN_SIZE_LG, gap: '1vw', top: '1.7vw', left: '2vw' },
    },
    topBlock: { width: '70%', height: '6%', offsetX: '0%', color: '#373150',
      sm: { width: '70%', height: '4.5%', offsetX: '0%' },
      md: { width: '70%', height: '6%', offsetX: '0%' },
      lg: { width: '70%', height: '6%', offsetX: '0%' },
    },
    sm: { left: '2.5%', width: '23%', height: '15%' },
    md: { left: '10.5%', width: '20%', height: '27%' },
    lg: { left: '15.5%', width: '20%', height: '40%' },
  },
  // ✅ 항상 표시
  {
    left: '64%', width: '16%', height: '25%', color: BUILDING_2,
    windows:  { cols: 5, rows: 10, size: WIN_SIZE_LG, gap: '1vw', color: WINDOW_2, top: '2.1vw', left: '3vw',
      sm: { cols: 6, rows: 7, size: WIN_SIZE_SM, gap: '2.3vw', top: '3.5vw', left: '4vw' },
      md: { cols: 5, rows: 7, size: WIN_SIZE_MD, gap: '1.5vw', top: '3vw', left: '3vw' },
      lg: { cols: 5, rows: 10, size: WIN_SIZE_LG, gap: '1vw', top: '2.1vw', left: '3vw' },
    },
    topBlock: { width: '90%', height: '8%', offsetX: '10%', color: '#373150',
      sm: { width: '70%', height: '5%', offsetX: '10%' },
      md: { width: '90%', height: '7%', offsetX: '10%' },
      lg: { width: '90%', height: '8%', offsetX: '10%' },
    },
    sm: { left: '77%', width: '32%', height: '20%' },
    md: { left: '55%', width: '19%', height: '18%' },
    lg: { left: '64%', width: '16%', height: '25%' },
  },
];

/** 레이어 설정: 앞 레이어일수록 진폭 크고 속도 빠름 */
const LAYERS: LayerConfig[] = [
  { buildings: backBuildings,  animation: `swayBack  ${LAYER_ANIM_DURATION} ${LAYER_ANIM_EASING} infinite` },
  { buildings: midBuildings,   animation: `swayMid   ${LAYER_ANIM_DURATION} ${LAYER_ANIM_EASING} infinite` },
  { buildings: frontBuildings, animation: `swayFront ${LAYER_ANIM_DURATION} ${LAYER_ANIM_EASING} infinite` },
];

// ============================================
// 빌딩 반응형 오버라이드 CSS 자동 생성
// md/lg 필드에 값이 있는 건물만 미디어 쿼리 생성
// ============================================

/**
 * 창문 size/gap 값으로 CSS 프로퍼티 문자열 배열 계산
 * (backgroundImage, backgroundSize, width)
 */
function computeWindowCSSProps(
  cols: number,
  size: string,
  gap: string,
  color: string,
  top?: string,
  left?: string,
): string[] {
  const sizeF = parseFloat(size);
  const gapF  = parseFloat(gap);
  const cellH = sizeF * WINDOW_ASPECT_RATIO;
  const tileW = sizeF + gapF;
  const tileH = cellH + gapF;

  const wPct = ((sizeF / tileW) * 100).toFixed(2);
  const hPct = ((cellH / tileH) * 100).toFixed(2);
  const svg  =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">` +
    `<rect width="${wPct}" height="${hPct}" fill="${color}"/></svg>`;
  const totalW = cols * sizeF + (cols - 1) * gapF;

  const props = [
    `background-image: url("data:image/svg+xml,${encodeURIComponent(svg)}");`,
    `background-size: calc(${size} + ${gap}) calc(${size} * ${WINDOW_ASPECT_RATIO} + ${gap});`,
    `width: ${totalW}vw;`,
  ];
  if (top  != null) props.push(`top: ${top}; bottom: ${top};`);
  if (left != null) props.push(`left: ${left};`);
  return props;
}

function buildResponsiveCSS(): string {
  const lines: string[] = [];

  const BPS = [
    { key: 'sm' as const, mq: '(max-width: 767px)'   },
    { key: 'md' as const, mq: '(min-width: 768px)'   },
    { key: 'lg' as const, mq: '(min-width: 1024px)'  },
  ] as const;

  LAYERS.forEach((layer, li) => {
    layer.buildings.forEach((b, bi) => {
      const bldSel = `[data-bld="bld-${li}-${bi}"]`;
      const winSel = `${bldSel} .win-layer`;

      // 빌딩 기본값 CSS (모든 화면 공통 fallback)
      const baseProps: string[] = [];
      if (b.left  != null) baseProps.push(`left: ${b.left};`);
      if (b.right != null) baseProps.push(`right: ${b.right};`);
      baseProps.push(`width: ${b.width};`);
      baseProps.push(`height: ${b.height};`);
      lines.push(`${bldSel} { ${baseProps.join(' ')} }`);

      // 창문 기본값 CSS (모든 화면 공통 fallback)
      if (b.windows) {
        const baseWinProps = computeWindowCSSProps(
          b.windows.cols, b.windows.size, b.windows.gap, b.windows.color,
          b.windows.top, b.windows.left,
        );
        lines.push(`${winSel} { position: absolute; background-repeat: repeat; background-position: 0 0; ${baseWinProps.join(' ')} }`);
      }

      // topBlock 기본값 CSS
      if (b.topBlock) {
        const tbSel = `${bldSel} .top-block`;
        lines.push(`${tbSel} { left: ${b.topBlock.offsetX}; width: ${b.topBlock.width}; height: ${b.topBlock.height}; background: ${b.topBlock.color}; }`);
      }

      // 브레이크포인트별 빌딩 오버라이드
      BPS.forEach(({ key, mq }) => {
        const bo = b[key];
        if (bo) {
          const props: string[] = [];
          if (bo.left   != null) props.push(`left: ${bo.left};`);
          if (bo.right  != null) props.push(`right: ${bo.right};`);
          if (bo.width  != null) props.push(`width: ${bo.width};`);
          if (bo.height != null) props.push(`height: ${bo.height};`);
          if (props.length > 0) {
            lines.push(`@media ${mq} { ${bldSel} { ${props.join(' ')} } }`);
          }
        }

        // 브레이크포인트별 창문 오버라이드
        if (b.windows) {
          const wo = b.windows[key];
          if (wo) {
            const effCols = wo.cols ?? b.windows.cols;
            const effSize = wo.size ?? b.windows.size;
            const effGap  = wo.gap  ?? b.windows.gap;
            const props = computeWindowCSSProps(
              effCols, effSize, effGap, b.windows.color,
              wo.top, wo.left,
            );
            lines.push(`@media ${mq} { ${winSel} { ${props.join(' ')} } }`);
          }
        }

        // 브레이크포인트별 topBlock 오버라이드
        if (b.topBlock) {
          const tbo = b.topBlock[key];
          if (tbo) {
            const tbSel = `${bldSel} .top-block`;
            const props: string[] = [];
            if (tbo.offsetX != null) props.push(`left: ${tbo.offsetX};`);
            if (tbo.width   != null) props.push(`width: ${tbo.width};`);
            if (tbo.height  != null) props.push(`height: ${tbo.height};`);
            if (tbo.color   != null) props.push(`background: ${tbo.color};`);
            if (props.length > 0) {
              lines.push(`@media ${mq} { ${tbSel} { ${props.join(' ')} } }`);
            }
          }
        }
      });
    });
  });

  return lines.join('\n');
}

const BUILDING_RESPONSIVE_CSS = buildResponsiveCSS();

// ============================================
// 반응형 CSS 변수 주입
// ============================================
const SCALE_CSS = `
  :root { --win-sz: ${SCALE.mobile.winSz}; --win-gap: ${SCALE.mobile.winGap}; }
  @media (min-width: 768px) { :root { --win-sz: ${SCALE.tablet.winSz}; --win-gap: ${SCALE.tablet.winGap}; } }
  @media (min-width: 1024px) { :root { --win-sz: ${SCALE.desktop.winSz}; --win-gap: ${SCALE.desktop.winGap}; } }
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
const Building = memo(function Building({ data, bldId }: { data: BuildingData; bldId: string }) {
  return (
    // 위치 래퍼 — topBlock이 잘리지 않도록 overflow 없음
    <div
      data-bld={bldId}
      className={`absolute bottom-0 ${visibilityClass(data.hideBelow)}`}
    >
      {/* topBlock — 빌딩 위에 튀어나오는 블록 */}
      {data.topBlock && (
        <div className={`top-block absolute bottom-full ${BUILDING_RADIUS}`} />
      )}

      {/* 빌딩 본체 — overflow-hidden으로 창문 클리핑 */}
      <div
        className={`absolute inset-0 overflow-hidden ${BUILDING_RADIUS}`}
        style={{ background: data.color }}
      >
        {data.windows && (
          <div className="win-layer" />
        )}
      </div>
    </div>
  );
});

const SwayingLayer = memo(function SwayingLayer({ buildings, animation, layerIndex }: LayerConfig & { layerIndex: number }) {
  return (
    <div className="absolute inset-0 will-change-transform" style={{ animation }}>
      {buildings.map((building, index) => (
        <Building key={index} data={building} bldId={`bld-${layerIndex}-${index}`} />
      ))}
    </div>
  );
});

const CityBackground = memo(function CityBackground() {
  return (
    <div className="absolute inset-0 z-1 overflow-hidden">
      <style>{SCALE_CSS}</style>
      <style>{BUILDING_RESPONSIVE_CSS}</style>
      <StarField />

      {LAYERS.map((layer, i) => (
        <SwayingLayer key={i} {...layer} layerIndex={i} />
      ))}
    </div>
  );
});

export default CityBackground;
