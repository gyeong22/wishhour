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


/**
 * 개별 빌딩 컴포넌트
 * @param data - 빌딩의 위치, 크기, 색상, 창, 상단 블록 등의 데이터
 *
 * 구성:
 * 1. 메인 빌딩 본체 (절대 위치로 배치)
 * 2. 상단 블록 (지붕 같은 추가 블록, 있을 경우만)
 * 3. 창들 (그리드로 배치된 여러 개의 작은 사각형)
 */
/** 홈페이지 정중앙에 표시될 메인 빌딩 데이터 (반응형) */
const singleBuilding: BuildingData = {
    width: '25%',          // 화면 너비의 20%
    height: '50%',         // 화면 높이의 50%
    color: 'linear-gradient(to bottom, #2f295c, #4f4a93)', // 상하 그라데이션
    windows: {
        cols: 4,
        rows: 6,
        size: 20,
        gap: 12,
        color: '#9C8FAF',
        top: 30,
        left: 30,
    },
    topBlock: {
        width: '80%',
        height: '3%',     // 픽셀 대신 백분율 사용
        offsetX: '10%',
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
                        background: '#2f295c',  // 상단 블록 색상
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
        </div>
    );
}
