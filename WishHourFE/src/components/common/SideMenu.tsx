import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useUIStore } from '../../stores/uiStore';

// ============================================
// 색상 정의
// ============================================
/** 패널 배경색 */
const COLOR_PANEL_BG = 'var(--color-panel-bg)';
/** 패널 배경 불투명도 */
const COLOR_PANEL_OPACITY = 0.95;
/** 메뉴 텍스트 색상 */
const COLOR_TEXT = 'rgba(255,255,255,0.9)';
/** 강조 아이콘 색상 */
const COLOR_ACCENT = 'var(--color-text-accent)';
/** 검색창 배경 */
const COLOR_SEARCH_BG = 'rgba(255,255,255,1)';
/** 검색창 테두리 */
const COLOR_SEARCH_BORDER = 'rgba(255,255,255,1)';
/** 검색 아이콘 / placeholder 색상 */
const COLOR_SEARCH_ICON_TEXT = 'rgb(147,147,147)';
/** 메뉴 항목 호버 배경 */
const COLOR_ITEM_HOVER = 'rgba(255,255,255,0.1)';

// ============================================
// 레이아웃 설정
// ============================================
/** 사이드 패널 너비 */
const PANEL_WIDTH = '16vw';
/** 패널 상단 여백 */
const PANEL_PADDING_TOP = '5vw';
/** 패널 내부 요소 간격 */
const PANEL_GAP = '0.5vw';

// ============================================
// 검색창 설정
// ============================================
/** 검색창 하단 여백 */
const SEARCH_MARGIN_BOTTOM = '1vw';
/** 검색창 내부 여백 */
const SEARCH_PADDING = '0.5vw 0.75vw';
/** 검색창 폰트 크기 */
const SEARCH_FONT_SIZE = '0.9vw';
/** 검색 아이콘 크기 */
const SEARCH_ICON_SIZE = '1vw';

// ============================================
// 메뉴 항목 설정
// ============================================
/** 메뉴 항목 상하/좌우 여백 */
const ITEM_PADDING = '0.6vw 0.75vw';
/** 메뉴 항목 모서리 둥글기 */
const ITEM_BORDER_RADIUS = '0.4vw';
/** 메뉴 항목 폰트 크기 */
const ITEM_FONT_SIZE = '1vw';
/** 메뉴 항목 간격 */
const ITEM_GAP = '0.3vw';
/** 아이콘 ↔ 텍스트 간격 */
const ITEM_ICON_GAP = '0.6vw';

// ============================================
// 애니메이션 설정
// ============================================
/** 슬라이드 / 페이드 지속 시간 */
const TRANSITION_DURATION = '300ms';

// ============================================
// 메뉴 항목 데이터
// ============================================
const menuItems = [
  { label: '프로젝트 소개', to: '/' },
  { label: '실시간 소원', to: '/' },
  { label: '전세계 통계', to: '/' },
  { label: '로그인', to: '/login' },
  { label: '회원가입', to: '/signup' },
];

// ============================================
// MenuItem 컴포넌트 (호버 상태 관리)
// ============================================
function MenuItem({ label, to, onClick }: { label: string; to: string; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);

  return (
    <li>
      <Link
        to={to}
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: ITEM_ICON_GAP,
          padding: ITEM_PADDING,
          borderRadius: ITEM_BORDER_RADIUS,
          fontSize: ITEM_FONT_SIZE,
          color: COLOR_TEXT,
          textDecoration: 'none',
          background: hovered ? COLOR_ITEM_HOVER : 'transparent',
          transition: `background ${TRANSITION_DURATION}`,
        }}
      >
        <span style={{ color: COLOR_ACCENT }}>✦</span>
        {label}
      </Link>
    </li>
  );
}

// ============================================
// SideMenu 컴포넌트
// ============================================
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
  const { isMenuOpen, closeMenu } = useUIStore();

  return (
    <>
      {/* placeholder 색상 — inline style로 설정 불가하여 style 태그 사용 */}
      <style>{`
        .sidemenu-search-input::placeholder { color: ${COLOR_SEARCH_ICON_TEXT}; }
      `}</style>

      {/* 오버레이 */}
      <div
        onClick={closeMenu}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 40,
          opacity: isMenuOpen ? 1 : 0,
          pointerEvents: isMenuOpen ? 'auto' : 'none',
          transition: `opacity ${TRANSITION_DURATION}`,
        }}
      />

      {/* 사이드 패널 */}
      <nav
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          zIndex: 50,
          width: PANEL_WIDTH,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: PANEL_GAP,
          paddingTop: PANEL_PADDING_TOP,
          transform: isMenuOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: `transform ${TRANSITION_DURATION}`,
        }}
      >
        {/* 배경 레이어 */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: COLOR_PANEL_BG,
            opacity: COLOR_PANEL_OPACITY,
            pointerEvents: 'none',
          }}
        />

        {/* 검색창 */}
        <div
          style={{
            position: 'relative',
            marginBottom: SEARCH_MARGIN_BOTTOM,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5vw',
            border: `1px solid ${COLOR_SEARCH_BORDER}`,
            background: COLOR_SEARCH_BG,
            padding: SEARCH_PADDING,
              marginTop: '0.9vw'
          }}
        >
          {/* 돋보기 아이콘 */}
          <svg
            style={{ width: SEARCH_ICON_SIZE, height: SEARCH_ICON_SIZE, flexShrink: 0, color: COLOR_SEARCH_ICON_TEXT }}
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
          {/* 검색 입력 */}
          <input
            type="text"
            placeholder="검색"
            className="sidemenu-search-input"
            style={{
              width: '100%',
              background: 'transparent',
              fontSize: SEARCH_FONT_SIZE,
              color: COLOR_SEARCH_ICON_TEXT,
              outline: 'none',
              border: 'none',
            }}
          />
        </div>

        {/* 메뉴 항목 리스트 */}
        <ul
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            gap: ITEM_GAP,
            listStyle: 'none',
            margin: 0,
            padding: 0,
          }}
        >
          {menuItems.map((item) => (
            <MenuItem key={item.label} label={item.label} to={item.to} onClick={closeMenu} />
          ))}
        </ul>
      </nav>
    </>
  );
}
