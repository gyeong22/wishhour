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
    size: number;         // 각 창의 크기 (px)
    gap: number;          // 창들 사이의 간격 (px)
    color: string;        // 창의 색상
    top: number;          // 창 그룹의 상단 위치 (px)
    left: number;         // 창 그룹의 좌측 위치 (px)
  };
  topBlock?: {            // 빌딩 위의 추가 블록 (지붕 같은)
    width: string;        // 상단 블록의 너비
    height: string;       // 상단 블록의 높이
    offsetX: string;      // 상단 블록의 좌측 오프셋
  };
};

/** 야경 배경에 배치될 빌딩들의 데이터 배열 (순서대로 좌측부터 우측으로 배치) */
const backgroundBuildings: BuildingData[] = [
  {
    left: '0%',
    width: '14%',
    height: '46%',
    color: '#74678B',
    windows: {
      cols: 4,
      rows: 5,
      size: 10,
      gap: 10,
      color: '#9B8FAE',
      top: 18,
      left: 18,
    },
    topBlock: {
      width: '58%',
      height: '18%',
      offsetX: '22%',
    },
  },
  {
    left: '12%',
    width: '10%',
    height: '38%',
    color: '#6D6184',
    windows: {
      cols: 3,
      rows: 4,
      size: 10,
      gap: 10,
      color: '#9387A8',
      top: 22,
      left: 18,
    },
  },
  {
    left: '29%',
    width: '13%',
    height: '60%',
    color: '#7B6E91',
    windows: {
      cols: 5,
      rows: 5,
      size: 10,
      gap: 10,
      color: '#9D90B0',
      top: 20,
      left: 20,
    },
  },
  {
    left: '64%',
    width: '13%',
    height: '60%',
    color: '#75688C',
    windows: {
      cols: 5,
      rows: 5,
      size: 10,
      gap: 10,
      color: '#9C8FAF',
      top: 22,
      left: 18,
    },
    topBlock: {
      width: '60%',
      height: '16%',
      offsetX: '40%',
    },
  },
  {
    left: '76%',
    width: '13%',
    height: '65%',
    color: '#7F7396',
    windows: {
      cols: 5,
      rows: 6,
      size: 10,
      gap: 10,
      color: '#A194B4',
      top: 18,
      left: 18,
    },
  },
  {
    right: '-1%',
    width: '6%',
    height: '44%',
    color: '#6F6386',
    windows: {
      cols: 2,
      rows: 4,
      size: 10,
      gap: 10,
      color: '#9589A8',
      top: 22,
      left: 16,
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
            background: data.color,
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
            display: 'grid',
            gridTemplateColumns: `repeat(${windows.cols}, ${windows.size}px)`, // 열 개수 및 크기 지정
            gap: `${windows.gap}px`,   // 창 사이의 간격
          }}
        >
          {/* 행 * 열 개수만큼 창 생성 */}
          {Array.from({ length: windows.cols * windows.rows }).map((_, index) => (
            <div
              key={index}
              style={{
                width: windows.size,
                height: windows.size + 8,  // 높이를 조금 더 길게 해서 창 같은 모양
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
 * 3. 바닥 (화면 하단의 어두운 바닥)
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
            'radial-gradient(rgba(255,255,255,0.8) 1.3px, transparent 1.3px)', // 1.3px 크기의 하얀 점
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

      {/* 🌑 바닥 레이어 - 화면 하단의 어두운 그라운드 */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: '13%',     // 화면 하단 13% 높이
          background: '#4B4460', // 짙은 보라색
        }}
      />
    </div>
  );
}