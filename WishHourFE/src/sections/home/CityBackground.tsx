// ============================================
// 색상 상수 정의
// ============================================
/** 빌딩 본체 그라디언트 — 상단 (밝은 보라) */
const COLOR_BUILDING_1_TOP = '#504478';
const COLOR_BUILDING_1_BOTTOM = '#75698e';
const COLOR_BUILDING_1 = `linear-gradient(to bottom, ${COLOR_BUILDING_1_TOP}, ${COLOR_BUILDING_1_BOTTOM})`;

const COLOR_BUILDING_2_TOP = '#373150';
const COLOR_BUILDING_2_BOTTOM = '#494267';
const COLOR_BUILDING_2 = `linear-gradient(to bottom, ${COLOR_BUILDING_2_TOP}, ${COLOR_BUILDING_2_BOTTOM})`;

const COLOR_WINDOW_1 = '#7e768a';
const COLOR_WINDOW_2 = '#71688a';

const COLOR_STAR = 'rgba(255,255,255,0.8)';

const BUILDING_BORDER_RADIUS = '0.2vw 0.2vw 0 0';

// ============================================
// 타입 정의
// ============================================
type BuildingData = {
  left?: string;
  right?: string;
  width: string;
  height: string;
  color: string;
  windows?: {
    cols: number;
    rows: number;
    size: string;         // vw 단위
    gap: string;          // vw 단위
    color: string;
    top: string;          // 창 그룹 상단 여백
    left: string;         // 창 그룹 좌측 여백
  };
  topBlock?: {
    width: string;
    height: string;
    offsetX: string;
    color: string;
  };
};

// ============================================
// 빌딩 데이터
// ============================================
const backgroundBuildings: BuildingData[] = [
  {
    left: '5%',
    width: '12%',
    height: '80%',
    color: COLOR_BUILDING_1,
  },
  {
    left: '10%',
    width: '12%',
    height: '70%',
    color: COLOR_BUILDING_1,
    windows: { cols: 6, rows: 5, size: '0.7vw', gap: '0.9vw', color: COLOR_WINDOW_1, top: '1.4vw', left: '1.8vw' },
  },
  {
    left: '0%',
    width: '10%',
    height: '73%',
    color: COLOR_BUILDING_1,
    windows: { cols: 5, rows: 5, size: '0.7vw', gap: '0.9vw', color: COLOR_WINDOW_1, top: '1.4vw', left: '2vw' },
  },
  {
    left: '30%',
    width: '11%',
    height: '70%',
    color: COLOR_BUILDING_1,
  },
  {
    left: '33%',
    width: '11%',
    height: '84%',
    color: COLOR_BUILDING_1,
    windows: { cols: 5, rows: 5, size: '0.7vw', gap: '0.8vw', color: COLOR_WINDOW_1, top: '1.4vw', left: '3.2vw' },
  },
  {
    left: '65.5%',
    width: '22%',
    height: '80%',
    color: COLOR_BUILDING_1,
    windows: { cols: 5, rows: 7, size: '0.7vw', gap: '0.9vw', color: COLOR_WINDOW_1, top: '2.5vw', left: '3.2vw' },
  },
  {
    left: '15.5%',
    width: '20%',
    height: '40%',
    color: COLOR_BUILDING_2,
    windows: { cols: 9, rows: 7, size: '0.7vw', gap: '1vw', color: COLOR_WINDOW_2, top: '1.7vw', left: '2vw' },
    topBlock: { width: '70%', height: '6%', offsetX: '0%', color: COLOR_BUILDING_2_TOP },
  },
  {
    left: '74%',
    width: '12%',
    height: '90%',
    color: COLOR_BUILDING_1,
    windows: { cols: 5, rows: 5, size: '0.7vw', gap: '0.9vw', color: COLOR_WINDOW_1, top: '1.4vw', left: '3.5vw' },
  },
  {
    left: '64%',
    width: '16%',
    height: '25%',
    color: COLOR_BUILDING_2,
    windows: { cols: 5, rows: 10, size: '0.7vw', gap: '1vw', color: COLOR_WINDOW_2, top: '2.1vw', left: '3vw' },
    topBlock: { width: '90%', height: '8%', offsetX: '10%', color: COLOR_BUILDING_2_TOP },
  },
  {
    right: '-1%',
    width: '7%',
    height: '79%',
    color: COLOR_BUILDING_1,
    windows: { cols: 3, rows: 5, size: '0.7vw', gap: '0.9vw', color: COLOR_WINDOW_1, top: '1.4vw', left: '2vw' },
  },
];

// ============================================
// 컴포넌트
// ============================================
function Building({ data }: { data: BuildingData }) {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: data.left,
        right: data.right,
        width: data.width,
        height: data.height,
        background: data.color,
        borderRadius: BUILDING_BORDER_RADIUS,
      }}
    >
      {data.topBlock && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: data.topBlock.offsetX,
            width: data.topBlock.width,
            height: data.topBlock.height,
            background: data.topBlock.color,
            borderRadius: BUILDING_BORDER_RADIUS,
          }}
        />
      )}

      {data.windows && (
        <div
          style={{
            position: 'absolute',
            top: data.windows.top,
            left: data.windows.left,
            bottom: data.windows.top,
            display: 'grid',
            gridTemplateColumns: `repeat(${data.windows.cols}, ${data.windows.size})`,
            gridAutoRows: `calc(${data.windows.size} * 1.6)`,
            gap: data.windows.gap,
            alignContent: 'start',
            overflow: 'hidden',
          }}
        >
          {Array.from({ length: data.windows.cols * 30 }).map((_, index) => (
            <div
              key={index}
              style={{
                width: data.windows!.size,
                height: `calc(${data.windows!.size} * 1.6)`,
                background: data.windows!.color,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CityBackground() {
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 1, overflow: 'hidden' }}>
      {/* 별 배경 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(${COLOR_STAR} 1.3px, transparent 1.3px)`,
          backgroundSize: '210px 210px',
          opacity: 0.75,
        }}
      />

      {/* 빌딩 레이어 */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {backgroundBuildings.map((building, index) => (
          <Building key={index} data={building} />
        ))}
      </div>
    </div>
  );
}
