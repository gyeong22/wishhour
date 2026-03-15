// ============================================
// 색상 상수 정의
// ============================================
/** 메인 배경색 - 어두운 회색 */
const COLOR_DARK_BG = '#271963';

/** 창/박스 색상 - 더 어두운 색 */
const COLOR_WINDOW_BOX = '#1a1a2e';

/** 보라색 그라데이션 시작색 */
const COLOR_PURPLE_DARK = '#2f295c';

/** 보라색 그라데이션 끝색 */
const COLOR_PURPLE_LIGHT = '#4f4a93';

/** 창 색상 - 밝은 보라색 */
const COLOR_WINDOW_LIGHT = '#9C8FAF';

// ============================================
// 간격 상수 정의
// ============================================
/** 작은 간격 */
const SPACING_SMALL = '4px';

/** 중간 간격 */
const SPACING_MEDIUM = '5px';

/** 창 간격 */
const SPACING_WINDOW = '12px';

/** 모서리 둥글기 */
const BORDER_RADIUS = '2px';

/**
 * 창문 박스 컴포넌트
 * 단순한 네모 상자와 그 안의 작은 사각형들 (윈도우 그리드)
 */
function WindowBox() {
  return (
    <div
      style={{
        width: '100%',              // 부모의 너비 전체 사용
        height: '100%',             // 부모의 높이 전체 사용
        background: COLOR_DARK_BG,  // 배경색: 어두운 회색
        display: 'flex',            // flexbox 레이아웃으로 자식 정렬
        gap: SPACING_MEDIUM,        // 자식들 사이의 간격
        paddingTop: '10px',         // 상단 내부 여백
        paddingLeft: '0px',         // 좌측 내부 여백
        paddingRight: '0px',        // 우측 내부 여백
        boxSizing: 'border-box',    // 테두리 포함해서 크기 계산
      }}
    >
      {/* 왼쪽 윈도우 섹션 */}
      <div
        style={{
          flex: 1,                           // 형제 div와 같은 비율로 공간 분배
          background: COLOR_DARK_BG,        // 배경색: 어두운 회색
          display: 'flex',                  // 내부 박스들을 flexbox로 정렬
          flexDirection: 'column',          // 세로 방향 배열 (위/아래)
          gap: SPACING_SMALL,               // 박스 사이 간격
          padding: '0px',                   // 내부 여백 없음
        }}
      >
        {/* 왼쪽 위 - 큰 박스 */}
        <div
          style={{
            flex: 5,
            background: COLOR_WINDOW_BOX,
            borderRadius: BORDER_RADIUS,
          }}
        />

        {/* 왼쪽 아래 - 박스 3개 (가로 배열) */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'row',
            gap: SPACING_SMALL,
          }}
        >
          {[1, 2, 3].map((i) => (
            <div
              key={`left-${i}`}
              style={{
                flex: 1,
                background: COLOR_WINDOW_BOX,
                borderRadius: BORDER_RADIUS,
              }}
            />
          ))}
        </div>
      </div>

      {/* 오른쪽 윈도우 섹션 */}
      <div
        style={{
          flex: 1,                           // 형제 div와 같은 비율로 공간 분배
          background: COLOR_DARK_BG,        // 배경색: 어두운 회색
          display: 'flex',                  // 내부 박스들을 flexbox로 정렬
          flexDirection: 'column',          // 세로 방향 배열 (위/아래)
          gap: SPACING_SMALL,               // 박스 사이 간격
          padding: '0px',                   // 내부 여백 없음
        }}
      >
        {/* 오른쪽 위 - 큰 박스 */}
        <div style={{ flex: 5, background: COLOR_WINDOW_BOX, borderRadius: BORDER_RADIUS }} />

        {/* 오른쪽 아래 - 박스 3개 (가로 배열) */}
        <div style={{ flex: 1, display: 'flex', gap: SPACING_SMALL }}>
          {[1, 2, 3].map((i) => (
            <div
              key={`right-${i}`}
              style={{
                flex: 1,                     // 형제 div와 같은 비율로 공간 분배
                background: COLOR_WINDOW_BOX, // 배경색: 어두운 회색
                borderRadius: BORDER_RADIUS   // 모서리 둥글기
              }}
            />
          ))}
        </div>
      </div>

    </div>
  );
}

/**
 * 야경 배경에 표시될 빌딩의 속성을 정의하는 타입
 */
type BuildingData = {
    left?: string;          // 빌딩의 좌측 위치 (percentage)
    right?: string;         // 빌딩의 우측 위치 (percentage)
    width: string;          // 빌딩의 너비
    height: string;         // 빌딩의 높이
    color: string;          // 빌딩의 색상 (hex color 또는 gradient)

    windows?: {             // 빌딩의 창(윈도우) 설정
        cols: number;       // 열 개수 (가로)
        rows: number;       // 행 개수 (세로)
        size: number;       // 각 창의 크기 (px)
        gap: number;        // 창들 사이의 간격 (px)
        color: string;      // 창의 색상
        top: number;        // 창 그룹의 상단 위치 (px)
        left: number;       // 창 그룹의 좌측 위치 (px)
    };
    topBlock?: {            // 빌딩 위의 추가 블록 (지붕 같은 추가 구조)
        width: string;      // 상단 블록의 너비
        height: string;     // 상단 블록의 높이
        offsetX: string;    // 상단 블록의 좌측 오프셋
    };
};

/**
 * 홈페이지 정중앙에 표시될 메인 빌딩 데이터 (반응형)
 * 보라색 그라데이션과 조명 창들로 표현된 야경 빌딩
 */
const singleBuilding: BuildingData = {
    width: '25%',           // 화면 너비의 25%
    height: '50%',          // 화면 높이의 50%
    color: `linear-gradient(to bottom, ${COLOR_PURPLE_DARK}, ${COLOR_PURPLE_LIGHT})`, // 상하 그라데이션
    windows: {
        cols: 4,            // 가로 4개 열
        rows: 6,            // 세로 6개 행
        size: 20,           // 각 창의 크기 20px
        gap: 12,            // 창 사이 간격 12px (SPACING_WINDOW)
        color: COLOR_WINDOW_LIGHT, // 창 색상: 밝은 보라색
        top: 30,            // 창 시작 위치 (상단에서 30px)
        left: 30,           // 창 시작 위치 (좌측에서 30px)
    },
    topBlock: {
        width: '80%',       // 상단 블록 너비 80%
        height: '3%',       // 상단 블록 높이 3% (백분율 사용)
        offsetX: '10%',     // 중앙 정렬을 위한 10% 오프셋
    },
};

function Building({ data }: { data: BuildingData }) {
    const windows = data.windows;

    return (
        <div
            style={{
                position: 'fixed',            // viewport를 기준으로 배치 (배경과 정렬)
                top: '19%',                       // 화면 최상단부터 시작
                left: '50%',                  // 화면 중앙 (가로)
                bottom: 0,                    // 바닥에 닿음
                transform: 'translateX(-50%)', // 수평 중앙 정렬만
                width: data.width,            // 빌딩 너비
                height: '100%',               // 화면 전체 높이
                background: data.color,       // 빌딩 색상
            }}
        >
            {/* 빌딩 상단 블록 렌더링 (있을 경우만) */}
            {data.topBlock && (
                <div
                    style={{
                        position: 'fixed',
                        top: `-${data.topBlock.height}`,  // 빌딩 위쪽에 배치
                        left: data.topBlock.offsetX,
                        width: data.topBlock.width,
                        height: data.topBlock.height,
                        background: COLOR_PURPLE_DARK, // 상단 블록 색상: 보라색
                    }}
                />
            )}
        </div>
    );
}

/**
 * 홈페이지의 히어로 섹션
 * 화면 정중앙에 건물을 렌더링
 */
export default function HomeHero() {
    return (
        <div
            style={{
                position: 'relative',
                width: '100%',
                height: '100%',
            }}
        >
            <Building data={singleBuilding} />

            {/* 테스트용 WindowBox */}
            <div
                style={{
                    position: 'fixed',
                    bottom: '50%',
                    right: '50%',
                    width: '9%',
                    height: '11%',
                }}
            >
                <WindowBox />
            </div>
        </div>
    );
}
