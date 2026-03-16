// ============================================
// 색상 상수 정의
// ============================================
/** 빌딩 본체 그라디언트 — 상단 (밝은 보라) */
const COLOR_BUILDING_1_TOP = '#504478';
/** 빌딩 본체 그라디언트 — 하단 (어두운 보라) */
const COLOR_BUILDING_1_BOTTOM = '#75698e';
/** 빌딩 본체 색상 — 어두운 보라색 계열 (위→아래 그라디언트) */
const COLOR_BUILDING_1 = `linear-gradient(to bottom, ${COLOR_BUILDING_1_TOP}, ${COLOR_BUILDING_1_BOTTOM})`;

/** 빌딩 본체 그라디언트 — 상단 (밝은 보라) */
const COLOR_BUILDING_2_TOP = '#373150';
/** 빌딩 본체 그라디언트 — 하단 (어두운 보라) */
const COLOR_BUILDING_2_BOTTOM = '#494267';
/** 빌딩 본체 색상 — 어두운 보라색 계열 (위→아래 그라디언트) */
const COLOR_BUILDING_2 = `linear-gradient(to bottom, ${COLOR_BUILDING_2_TOP}, ${COLOR_BUILDING_2_BOTTOM})`;

/** 빌딩 창문 색상 — 밝은 보라색 계열 (빌딩 본체보다 밝음) */
const COLOR_WINDOW_1 = '#7e768a';
const COLOR_WINDOW_2 = '#71688a';

/** 별 색상 */
const COLOR_STAR = 'rgba(255,255,255,0.8)';

/** 빌딩 상단 모서리 둥글기 */
const BUILDING_BORDER_RADIUS = '0.2vw 0.2vw 0 0';

/** 야경 배경에 표시될 빌딩의 속성을 정의하는 타입 */
type BuildingData = {
  left?: string;          // 빌딩의 좌측 위치 (percentage)
  right?: string;         // 빌딩의 우측 위치 (percentage)
  width: string;          // 빌딩의 너비
  height: string;         // 빌딩의 높이
  color: string;          // 빌딩의 색상 (hex color)

  windows?: {             // 빌딩의 창(윈도우) 설정
    cols: number;         // 열 개수 (가로)
    rows: number;         // 행 개수 (세로)
    size: string;         // 각 창의 크기 (vw 단위)
    gap: string;          // 창들 사이의 간격 (vw 단위)
    color: string;        // 창의 색상
    top: string;          // 창 그룹의 상단 위치 (vw 단위)
    left: string;         // 창 그룹의 좌측 위치 (vw 단위)
  };
  topBlock?: {            // 빌딩 위의 추가 블록 (지붕 같은)
    width: string;        // 상단 블록의 너비
    height: string;       // 상단 블록의 높이
    offsetX: string;      // 상단 블록의 좌측 오프셋
    color: string;        // 창의 색상
  };
};

/** 야경 배경에 배치될 빌딩들의 데이터 배열 (순서대로 좌측부터 우측으로 배치) */
const backgroundBuildings: BuildingData[] = [

  // 2
  {
    left: '5%',
    width: '12%',
    height: '80%',
    color: COLOR_BUILDING_1,

  },
  // 3
  {
    left: '10%',
    width: '12%',
    height: '70%',
    color: COLOR_BUILDING_1,
    windows: {
      cols: 6,
      rows: 5,
      size: '0.7vw',
      gap: '0.9vw',
      color: COLOR_WINDOW_1,
      top: '1.4vw',
      left: '1.8vw',
    },
  },

  {
    left: '0%',
    width: '10%',
    height: '73%',
    color: COLOR_BUILDING_1,
    windows: {
      cols: 6,
      rows: 5,
      size: '0.7vw',
      gap: '0.9vw',
      color: COLOR_WINDOW_1,
      top: '1.4vw',
      left: '2vw',
    },

  // 1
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
    windows: {
      cols: 5,
      rows: 5,
      size: '0.7vw',
      gap: '0.8vw',
      color: COLOR_WINDOW_1,
      top: '1.4vw',
      left: '3.2vw',
    },
  },
  {
    left: '65.5%',
    width: '22%',
    height: '80%',
    color: COLOR_BUILDING_1,
    windows: {
      cols: 5,
      rows: 7,
      size: '0.7vw',
      gap: '0.9vw',
      color: COLOR_WINDOW_1,
      top: '2.5vw',
      left: '3.2vw',
    },
  },

  {
    left: '15.5%',
    width: '20%',
    height: '40%',
    color: COLOR_BUILDING_2,
    windows: {
      cols: 9,
      rows: 7,
      size: '0.7vw',
      gap: '1vw',
      color: COLOR_WINDOW_2,
      top: '1.7vw',
      left: '2vw',
    },
    topBlock: {
      width: '70%',
      height: '6%',
      offsetX:  '0%',
      color: COLOR_BUILDING_2_TOP,
    },
  },
  {
    left: '74%',
    width: '12%',
    height: '90%',
    color: COLOR_BUILDING_1,
    windows: {
      cols: 5,
      rows: 5,
      size: '0.7vw',
      gap: '0.9vw',
      color: COLOR_WINDOW_1,
      top: '1.4vw',
      left: '3.5vw',
    },
  },
  {
    left: '64%',
    width: '16%',
    height: '25%',
    color: COLOR_BUILDING_2,
    windows: {
      cols: 5,
      rows: 10,
      size: '0.7vw',
      gap: '1vw',
      color: COLOR_WINDOW_2,
      top: '2.1vw',
      left: '3vw',
    },
    topBlock: {
      width: '90%',
      height: '8%',
      offsetX: '10%',
      color: COLOR_BUILDING_2_TOP,
    },
  },
  {
    right: '-1%',
    width: '7%',
    height: '79%',
    color: COLOR_BUILDING_1,
    windows: {
      cols: 3,
      rows: 5,
      size: '0.7vw',
      gap: '0.9vw',
      color: COLOR_WINDOW_1,
      top: '1.4vw',
      left: '2vw',
    },
  },
];

/**
 * 개별 빌딩 컴포넌트
 * @param data - 빌딩의 위치, 크기, 색상, 창, 상단 블록 등의 데이터
 *
 * 구성:
 * 1. 메인 빌딩 본체 (절대 위치로 배치)
 * 2. 상단 블록 (지붕 같은 추가 블록, 있을 경우만)
 * 3. 창들 (그리드로 배치된 여러 개의 작은 사각형)
 */
function Building({ data }: { data: BuildingData }) {
  const windows = data.windows;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,                    // 화면 하단에서부터 시작
        left: data.left,              // 지정된 좌측 위치
        right: data.right,            // 지정된 우측 위치
        width: data.width,            // 빌딩 너비
        height: data.height,          // 빌딩 높이
        background: data.color,       // 빌딩 색상
        borderRadius: BUILDING_BORDER_RADIUS, // 상단 모서리 둥글게
      }}
    >
      {/* 빌딩 상단 블록 렌더링 (있을 경우만) */}
      {data.topBlock && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',            // 빌딩 위쪽에 배치
            left: data.topBlock.offsetX,
            width: data.topBlock.width,
            height: data.topBlock.height,
            background: data.topBlock.color,
            borderRadius: BUILDING_BORDER_RADIUS, // 상단 모서리 둥글게
          }}
        />
      )}

      {/* 빌딩의 창들을 그리드로 렌더링 (있을 경우만) */}
      {windows && (
        <div
          style={{
            position: 'absolute',
            top: windows.top,
            left: windows.left,
            bottom: windows.top,       // 상단 여백과 동일하게 하단도 여백 확보
            display: 'grid',
            gridTemplateColumns: `repeat(${windows.cols}, ${windows.size})`,   // 열 개수 및 크기 (vw)
            gridAutoRows: `calc(${windows.size} * 1.6)`,                       // 행 높이: 창 크기의 1.6배 (세로로 긴 창)
            gap: windows.gap,          // 창 사이의 간격 (vw)
            alignContent: 'start',     // 창을 위에서부터 채움
            overflow: 'hidden',        // 넘치는 창 숨김
          }}
        >
          {/* 빌딩을 가득 채울 만큼 창 생성 (overflow: hidden으로 클리핑) */}
          {Array.from({ length: windows.cols * 30 }).map((_, index) => (
            <div
              key={index}
              style={{
                width: windows.size,
                height: `calc(${windows.size} * 1.6)`,  // 세로로 긴 직사각형 창
                background: windows.color,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * 홈페이지의 야경 배경 컴포넌트
 *
 * 3개 레이어로 구성:
 * 1. 별 배경 (라디얼 그래디언트로 점들을 배치해 별처럼 보이게)
 * 2. 빌딩들 (여러 개의 Building 컴포넌트를 렌더링)
 */
export default function CityBackground() {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,           // 상하좌우 모두 0으로 전체 영역 차지
        zIndex: 1,          // 레이어 깊이 (Header는 3, Layout의 main은 2)
        overflow: 'hidden', // 넘치는 콘텐츠 숨김
      }}
    >
      {/* 🌟 별 패턴 레이어 - radial-gradient로 반복되는 점들을 표현 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            `radial-gradient(${COLOR_STAR} 1.3px, transparent 1.3px)`, // 1.3px 크기의 하얀 점
          backgroundSize: '210px 210px', // 210px 간격으로 반복
          opacity: 0.75,     // 투명도 75%로 약한 별 표현
        }}
      />

      {/* 🏢 배경 빌딩 레이어 - 여러 빌딩들을 배치 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
        }}
      >
        {/* backgroundBuildings 배열의 각 빌딩을 Building 컴포넌트로 렌더링 */}
        {backgroundBuildings.map((building, index) => (
          <Building key={index} data={building} />
        ))}
      </div>


    </div>
  );
}
