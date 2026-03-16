import { useUIStore } from '../../stores/uiStore';

// ============================================
// 색상 상수 정의
// ============================================
/** 햄버거 아이콘 선 색상 */
const ICON_COLOR = '#f7d9a7';
/** 타이틀 텍스트 색상 */
const TITLE_COLOR = 'inherit';

// ============================================
// 헤더 레이아웃 설정
// ============================================
/** 헤더 상하/좌우 여백 */
const HEADER_PADDING = '1.5vw 1.5vw';

// ============================================
// 타이틀 설정
// ============================================
/** 타이틀 폰트 크기 */
const TITLE_FONT_SIZE = '6vw';
/** 타이틀 자간 */
const TITLE_LETTER_SPACING = '0.2vw';
/** 타이틀 폰트 굵기 */
const TITLE_FONT_WEIGHT = 300;
/** 타이틀 상단 위치 (뷰포트 기준) */
const TITLE_TOP = '2.5vh';

// ============================================
// 햄버거 아이콘 설정
// ============================================
/** 아이콘 전체 컨테이너 크기 */
const HAMBURGER_WIDTH = '2vw';
const HAMBURGER_HEIGHT = '2vw';

/** 선 공통 높이(굵기) */
const LINE_THICKNESS = '0.28vw';
/** 선 사이 간격 */
const LINE_GAP = '0.4vw';
/** 선 공통 모서리 둥글기 */
const LINE_RADIUS = '1px';

/** 위 선 너비 / 왼쪽 오프셋 */
const LINE_TOP_WIDTH = '100%';
const LINE_TOP_LEFT = '0%';
/** 가운데 선 너비 / 왼쪽 오프셋 */
const LINE_MID_WIDTH = '100%';
const LINE_MID_LEFT = '15%';
/** 아래 선 너비 / 왼쪽 오프셋 */
const LINE_BOT_WIDTH = '100%';
const LINE_BOT_LEFT = '5%';

/**
 * 헤더 컴포넌트
 * 페이지 상단에 위치하며 메뉴 토글 버튼과 프로젝트 제목을 표시
 *
 * 구성:
 * 1. 메뉴 토글 버튼 (좌측)
 * 2. 프로젝트 제목 "WISH HOUR" (중앙)
 */
export default function Header() {
  // UI 스토어에서 메뉴 토글 함수 가져오기
  const toggleMenu = useUIStore((s) => s.toggleMenu);

  return (
    <header
      style={{
        position: 'relative',        // 자식 요소의 절대 위치 기준점
        zIndex: 60,                  // 네비게이션바(z-50)보다 위에 표시
        display: 'flex',             // flexbox 레이아웃
        alignItems: 'center',        // 수직 중앙 정렬
        justifyContent: 'space-between', // 양쪽 끝에 배치
        padding: HEADER_PADDING,
      }}
    >
      {/* 메뉴 토글 버튼 - 햄버거 메뉴 아이콘 */}
      <button
        type="button"
        onClick={toggleMenu}         // 클릭 시 메뉴 표시/숨기기
        style={{
          background: 'transparent', // 배경 제거
          border: 'none',            // 테두리 제거
          cursor: 'pointer',         // 마우스 커서를 포인터로 변경
          padding: 0,
          width: HAMBURGER_WIDTH,
          height: HAMBURGER_HEIGHT,
          position: 'relative',      // 선들의 절대 위치 기준점
        }}
      >
        {/* 위 선 */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: LINE_TOP_LEFT,
          width: LINE_TOP_WIDTH,
          height: LINE_THICKNESS,
          background: ICON_COLOR,
          borderRadius: LINE_RADIUS,
        }} />
        {/* 가운데 선 */}
        <div style={{
          position: 'absolute',
          top: `calc(${LINE_THICKNESS} + ${LINE_GAP})`,
          left: LINE_MID_LEFT,
          width: LINE_MID_WIDTH,
          height: LINE_THICKNESS,
          background: ICON_COLOR,
          borderRadius: LINE_RADIUS,
        }} />
        {/* 아래 선 */}
        <div style={{
          position: 'absolute',
          top: `calc(${LINE_THICKNESS} + ${LINE_GAP} + ${LINE_THICKNESS} + ${LINE_GAP})`,
          left: LINE_BOT_LEFT,
          width: LINE_BOT_WIDTH,
          height: LINE_THICKNESS,
          background: ICON_COLOR,
          borderRadius: LINE_RADIUS,
        }} />
      </button>

      {/* 프로젝트 제목 - 화면 중앙에 절대 위치 */}
      <div
        id="project-title"
        style={{
          position: 'fixed',         // 뷰포트 기준으로 자유 배치
          top: TITLE_TOP,            // 상단에서 내려오는 위치 (TITLE_TOP으로 조절)
          left: '50%',               // 좌측에서 50% (화면 중앙)
          transform: 'translateX(-50%)', // X축 -50%로 이동하여 정확한 중앙 정렬
          fontSize: TITLE_FONT_SIZE,
          letterSpacing: TITLE_LETTER_SPACING,
          fontWeight: TITLE_FONT_WEIGHT,
          color: TITLE_COLOR,
        }}
      >
        WISH HOUR
      </div>
    </header>
  );
}
