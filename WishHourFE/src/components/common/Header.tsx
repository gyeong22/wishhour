import { useUIStore } from '../../stores/uiStore';

// ============================================
// 색상 상수 정의
// ============================================
/** 메뉴 아이콘 색상 - 따뜻한 베이지색 */
const ICON_COLOR = '#f7d9a7';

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
        padding: '20px 24px',        // 상하 20px, 좌우 24px 여백
      }}
    >
      {/* 메뉴 토글 버튼 - 햄버거 메뉴 아이콘 */}
      <button
        type="button"
        onClick={toggleMenu}         // 클릭 시 메뉴 표시/숨기기
        style={{
          background: 'transparent', // 배경 제거
          border: 'none',            // 테두리 제거
          color: ICON_COLOR,         // 아이콘 색상: 따뜻한 베이지색
          fontSize: '28px',          // 아이콘 크기
          cursor: 'pointer',         // 마우스 커서를 포인터로 변경
        }}
      >
        ☰
      </button>

      {/* 프로젝트 제목 - 화면 중앙에 절대 위치 */}
      <div
        id="project-title"
        style={{
          position: 'absolute',      // 부모(header)를 기준으로 절대 위치
          left: '50%',               // 좌측에서 50% (화면 중앙)
          transform: 'translateX(-50%)', // X축 -50%로 이동하여 정확한 중앙 정렬
          fontSize: '6vw',           // 제목 크기 (화면 너비에 비례)
          letterSpacing: '6px',      // 글자 간격
          fontWeight: 300,           // 얇은 굵기 (라이트)
        }}
      >
        WISH HOUR
      </div>
    </header>
  );
}