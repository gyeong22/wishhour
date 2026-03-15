import { Link } from 'react-router-dom';
import { useUIStore } from '../../stores/uiStore';

// ============================================
// 메뉴 설정 및 상수
// ============================================
/**
 * 사이드 메뉴에 표시될 네비게이션 항목들
 * 각 항목은 레이블과 이동할 경로(to)를 가짐
 */
const menuItems = [
  { label: '프로젝트 소개', to: '/' },
  { label: '실시간 소원', to: '/' },
  { label: '전세계 통계', to: '/' },
  { label: '로그인', to: '/login' },
  { label: '회원가입', to: '/signup' },
];

/**
 * 사이드 메뉴 컴포넌트
 * 햄버거 메뉴 아이콘 클릭 시 좌측에서 나타나는 네비게이션 패널
 *
 * 구성:
 * 1. 반투명 오버레이 - 메뉴 활성화 시 배경을 어둡게 처리
 * 2. 사이드 패널 - 검색창과 메뉴 항목들을 포함
 * 3. 메뉴 항목 리스트 - 프로젝트 정보, 통계, 로그인 등
 */
export default function SideMenu() {
  // UI 스토어에서 메뉴 상태(열림/닫힘) 및 제어 함수 가져오기
  const { isMenuOpen, closeMenu } = useUIStore();

  return (
    <>
      {/*
        오버레이 - 메뉴 활성화 시 화면을 어둡게 처리
        클릭 시 메뉴를 닫음
      */}
      <div
        className={`
          fixed                        // 고정 위치 배치
          inset-0                      // 전체 화면 덮음
          z-40                         // 오버레이 z-index
          transition-opacity           // 투명도 변화 애니메이션
          duration-300                 // 애니메이션 지속 시간 300ms
          ${isMenuOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}
        `}
        onClick={closeMenu}
      />

      {/*
        사이드 패널 - 메뉴 본체
        좌측에서 슬라이드로 나타나는 네비게이션 패널
        주의: fixed와 relative를 동시에 쓰면 충돌하므로 fixed만 사용
              (fixed 요소는 자체적으로 absolute 자식의 기준점 역할을 함)
      */}
      <nav
        className={`
          fixed                        // 화면에 고정 (viewport 기준)
          top-0 left-0                 // 좌측 상단에 배치
          z-50                         // 오버레이(z-40)보다 위에 표시
          flex                         // flexbox 레이아웃
          h-full                       // 높이: 화면 전체
          w-64                         // 너비: 256px
          flex-col                     // 세로 방향 배치
          gap-2                        // 자식 요소 간격
          px-5 pt-20                   // 패딩: 좌우 5px, 상단 20px
          transition-transform         // 위치 변화 애니메이션
          duration-300                 // 애니메이션 지속 시간 300ms
          ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* 배경 레이어 - nav 내부, 화면 맨 위부터 채움 */}
        <div
          className="
            absolute                       // nav 기준 절대 위치
            inset-0                        // nav 전체를 덮음 (상단부터 하단까지)
            bg-[var(--color-panel-bg)]     // 패널 배경색
            opacity-95                     // 95% 불투명도 (5% 투명도)
            pointer-events-none            // 마우스 이벤트 통과
          "
        />

        {/* 검색 입력창 */}
        <div
          className="
            relative                      // 배경 레이어(absolute) 위에 표시
            mb-4                          // 하단 여백 4개 단위
            flex                           // flexbox 레이아웃
            items-center                   // 수직 중앙 정렬
            gap-2                          // 자식 요소 간격
            rounded-md                     // 모서리 둥글기
            border                         // 테두리
            border-white/20                // 테두리 색: 흰색 20% 투명도
            bg-white/10                    // 배경: 흰색 10% 투명도
            px-3 py-2                      // 패딩: 좌우 3px, 상하 2px
          "
        >
          {/* 돋보기 검색 아이콘 */}
          <svg
            className="
              h-4 w-4                     // 크기: 16x16px
              shrink-0                    // 축소 불가
              text-white/60               // 색상: 흰색 60% 투명도
            "
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          {/* 검색 텍스트 입력 필드 */}
          <input
            type="text"
            placeholder="검색"
            className="
              w-full                     // 너비: 전체
              bg-transparent             // 배경: 투명
              text-sm                    // 글자 크기: small
              text-white                 // 글자 색: 흰색
              placeholder-white/50       // placeholder 색: 흰색 50% 투명도
              outline-none               // 포커스 테두리 제거
            "
          />
        </div>

        {/* 메뉴 항목 리스트  */}
        <ul
          className="
            relative                     // 배경 레이어(absolute) 위에 표시
            flex                         // flexbox 레이아웃
            flex-col                     // 세로 방향 배치
            gap-1                        // 항목 간격
          "
        >
          {/* 각 메뉴 항목을 반복 렌더링 */}
          {menuItems.map((item) => (
            <li key={item.label}>
              {/* 메뉴 링크 항목 */}
              <Link
                to={item.to}
                onClick={closeMenu}      // 항목 클릭 시 메뉴 닫기
                className="
                  flex                   // flexbox 레이아웃
                  items-center           // 수직 중앙 정렬
                  gap-3                  // 자식 요소 간격
                  rounded-md             // 모서리 둥글기
                  px-3 py-3              // 패딩: 좌우 3px, 상하 3px
                  text-base              // 글자 크기
                  text-white/90          // 글자 색: 흰색 90% 투명도
                  transition-colors      // 색상 변화 애니메이션
                  hover:bg-white/10      // 호버 시: 배경색 흰색 10% 투명도
                "
              >
                {/* 항목 왼쪽 별 아이콘 (향후 SVG로 교체 예정) */}
                <span className="text-[var(--color-text-accent)]">  {/* 강조 색상 */}
                  ✦
                </span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}