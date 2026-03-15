import KoalaBuilding from './KoalaCharacter';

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

// ============================================
// 창문 배치 설정
// ============================================
/** 창문 하나의 크기 (vw 기준) */
const WINDOW_WIDTH = '9vw';
const WINDOW_HEIGHT = '11vh';

/**
 * 창문 8개의 위치 데이터 (2열 × 4행)
 * - col: 열 번호 (0 = 왼쪽, 1 = 오른쪽)
 * - row: 행 번호 (0~3, 위에서 아래로)
 */
const WINDOW_COLS = 2;           // 열 개수
const WINDOW_GAP_X = '2vw';     // 열 사이 가로 간격
const WINDOW_GAP_Y = '9vh';   // 행 사이 세로 간격
const WINDOW_TOP_START = '30%';  // 첫 번째 행의 상단 시작 위치

/**
 * 홈페이지의 히어로 섹션
 * 화면 정중앙에 건물과 8개의 창문(2열 × 4행), 중간 버튼을 렌더링
 * 구조: 상단 창문 4개 → "불 끄고 소원 빌기" 버튼 → 하단 창문 4개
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
            <KoalaBuilding />

            {/* 자글자글 테두리 효과를 위한 SVG 필터 정의 (화면에 표시되지 않음) */}
            <svg style={{ position: 'absolute', width: 0, height: 0 }}>
                <defs>
                    <filter id="rough-border">
                        {/* 노이즈 생성 */}
                        <feTurbulence
                            type="fractalNoise"
                            baseFrequency="0.065"
                            numOctaves="3"
                            seed="5"
                            result="noise"
                        />
                        {/* 노이즈로 외곽선을 비틀어 자글자글하게 */}
                        <feDisplacementMap
                            in="SourceGraphic"
                            in2="noise"
                            scale="3"
                            xChannelSelector="R"
                            yChannelSelector="G"
                        />
                    </filter>
                </defs>
            </svg>

            {/* ========== 창문 + 버튼 전체 컨테이너 ========== */}
            <div
                style={{
                    position: 'fixed',
                    top: WINDOW_TOP_START,             // 창문 시작 위치 (상단)
                    left: '50%',                       // 화면 중앙 기준
                    transform: 'translateX(-50%)',     // 수평 중앙 정렬
                    display: 'flex',
                    flexDirection: 'column',           // 세로 배치: 상단창문 → 버튼 → 하단창문
                    alignItems: 'center',
                    gap: '0',                          // 간격 없음 - 버튼이 gap 자리를 차지
                    zIndex: 2,
                }}
            >
                {/* 상단 창문 4개 (2열 × 2행) */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${WINDOW_COLS}, ${WINDOW_WIDTH})`,
                        gridTemplateRows: `repeat(2, ${WINDOW_HEIGHT})`,
                        gap: `${WINDOW_GAP_Y} ${WINDOW_GAP_X}`,
                    }}
                >
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div
                            key={`window-top-${i}`}
                            style={{ width: WINDOW_WIDTH, height: WINDOW_HEIGHT }}
                        >
                            <WindowBox />
                        </div>
                    ))}
                </div>

                {/* ========== "불 끄고 소원 빌기" 버튼 래퍼 (WINDOW_GAP_Y 높이 유지) ========== */}
                <div
                    style={{
                        width: '100%',
                        height: WINDOW_GAP_Y,                      // 행 간격과 동일한 높이 확보
                        display: 'flex',
                        alignItems: 'center',                      // 버튼을 세로 중앙 정렬
                        justifyContent: 'center',
                    }}
                >
                <button
                    type="button"
                    style={{
                        position: 'relative',                      // 테두리 레이어 기준점
                        width: '100%',                             // 창문 그리드 전체 너비
                        padding: '0.8vh 1vw',                      // 내부 여백 (버튼 자연스러운 높이)
                        background: 'linear-gradient(90deg, #1a1a2e, #2f295c, #1a1a2e)', // 어두운 배경
                        border: 'none',                            // 버튼 자체 테두리 제거
                        borderRadius: '4px',                       // 모서리 둥글기
                        cursor: 'pointer',                         // 포인터 커서
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.8vw',                              // 별 아이콘과 텍스트 사이 간격
                    }}
                >
                    {/* 자글자글 테두리 전용 레이어 - 내용물과 분리하여 필터만 적용 */}
                    <div
                        style={{
                            position: 'absolute',
                            inset: 0,                              // 버튼 전체를 덮음
                            border: '3px solid rgba(255, 255, 255, 0.5)',
                            borderRadius: '4px',
                            filter: 'url(#rough-border)',          // 테두리에만 자글자글 필터
                            pointerEvents: 'none',                 // 클릭 이벤트 통과
                        }}
                    />

                    {/* 왼쪽 별 (나중에 SVG로 교체 예정) */}
                    <span style={{ fontSize: '1.4vw' }}>⭐</span>

                    {/* 무지개 그라데이션 텍스트 */}
                    <span
                        style={{
                            fontSize: '1.4vw',
                            fontWeight: 700,
                            background: 'linear-gradient(90deg, #ff6b6b, #ffd93d, #6bcb77, #4d96ff, #c77dff)',
                            WebkitBackgroundClip: 'text',          // 텍스트에 그라데이션 적용
                            WebkitTextFillColor: 'transparent',    // 텍스트 색상 투명 처리
                            letterSpacing: '0.2vw',
                        }}
                    >
                        불 끄고 소원 빌기
                    </span>

                    {/* 오른쪽 별 (나중에 SVG로 교체 예정) */}
                    <span style={{ fontSize: '1.4vw' }}>⭐</span>
                </button>
                </div>

                {/* 하단 창문 4개 (2열 × 2행) */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${WINDOW_COLS}, ${WINDOW_WIDTH})`,
                        gridTemplateRows: `repeat(2, ${WINDOW_HEIGHT})`,
                        gap: `${WINDOW_GAP_Y} ${WINDOW_GAP_X}`,
                    }}
                >
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div
                            key={`window-bottom-${i}`}
                            style={{ width: WINDOW_WIDTH, height: WINDOW_HEIGHT }}
                        >
                            <WindowBox />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
