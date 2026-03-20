import { memo, useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logoutApi } from '../../features/auth/api';
import { clearAccessToken, hasStoredAccessToken } from '../../lib/axios';
import { useUIStore } from '../../stores/uiStore';
import navStarImage from '../../assets/images/nav_star.svg';

// ============================================
// 디자인 토큰
// ============================================
/**
 * 사이드 메뉴 전반에서 사용하는 디자인 값을 구조적으로 관리한다.
 * 색상 / 크기 / 간격 / 애니메이션 값을 한곳에 모아 유지보수를 쉽게 한다.
 */
const TOKENS = {
  color: {
    panelBackground: 'var(--color-panel-bg)',
    text: 'rgba(255, 255, 255, 0.9)',
    searchBackground: 'rgba(255, 255, 255, 1)',
    searchBorder: 'rgba(255, 255, 255, 1)',
    searchText: 'rgb(147, 147, 147)',
    itemHover: 'rgba(255, 255, 255, 0.1)',
    transparent: 'transparent',
  },
  size: {
    panelWidth: '15vw',
    panelHeight: '100%',
    searchIconSize: '1vw',
    menuIconWidth: '2em',
  },
  spacing: {
    panelPaddingTop: '5vw',
    panelGap: '0.5vw',
    panelContentPaddingX: '0vw',
    searchMarginTop: '0.9vw',
    searchMarginBottom: '1vw',
    searchPadding: '0.5vw 0.75vw',
    searchInnerGap: '0.5vw',
    itemPadding: '0.6vw 0.75vw',
    itemGap: '0.3vw',
    itemIconGap: '0.6vw',
  },
  typography: {
    searchFontSize: '0.9vw',
    itemFontSize: '1vw',
  },
  animation: {
    transitionDuration: '300ms',
  },
  zIndex: {
    overlay: 40,
    panel: 50,
  },
} as const;

// ============================================
// 메뉴 항목 데이터
// ============================================
/**
 * 사이드 메뉴에서 렌더링할 정적 메뉴 목록 타입
 */
type LinkMenuItem = {
  label: string;
  to: string;
};

const COMMON_MENU_ITEMS: LinkMenuItem[] = [
  { label: '메인', to: '/' },
  { label: '어스아워', to: '/earthhour' },
];

const GUEST_MENU_ITEMS: LinkMenuItem[] = [
  { label: '로그인', to: '/login' },
  { label: '회원가입', to: '/signup' },
];

const AUTH_MENU_ITEMS: LinkMenuItem[] = [
  { label: '마이페이지', to: '/mypage' },
];

// ============================================
// 정적 스타일
// ============================================
/**
 * 상태값과 무관하게 고정으로 사용하는 스타일들
 * JSX 내부의 즉석 style 객체 사용을 최소화하기 위해 분리한다.
 */
const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    zIndex: TOKENS.zIndex.overlay,
  } satisfies CSSProperties,

  nav: {
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: TOKENS.zIndex.panel,
    width: TOKENS.size.panelWidth,
    height: TOKENS.size.panelHeight,
    display: 'flex',
    flexDirection: 'column',
    gap: TOKENS.spacing.panelGap,
    paddingTop: TOKENS.spacing.panelPaddingTop,
    paddingLeft: TOKENS.spacing.panelContentPaddingX,
    paddingRight: TOKENS.spacing.panelContentPaddingX,
  } satisfies CSSProperties,

  panelBackground: {
    position: 'absolute',
    inset: 0,
    background: TOKENS.color.panelBackground,
    opacity: 0.95,
    pointerEvents: 'none',
  } satisfies CSSProperties,

  searchContainer: {
    position: 'relative',
    marginTop: TOKENS.spacing.searchMarginTop,
    marginBottom: TOKENS.spacing.searchMarginBottom,
    display: 'flex',
    alignItems: 'center',
    gap: TOKENS.spacing.searchInnerGap,
    border: `1px solid ${TOKENS.color.searchBorder}`,
    background: TOKENS.color.searchBackground,
    padding: TOKENS.spacing.searchPadding,
  } satisfies CSSProperties,

  searchIcon: {
    width: TOKENS.size.searchIconSize,
    height: TOKENS.size.searchIconSize,
    flexShrink: 0,
    color: TOKENS.color.searchText,
  } satisfies CSSProperties,

  searchInput: {
    width: '100%',
    background: TOKENS.color.transparent,
    fontSize: TOKENS.typography.searchFontSize,
    color: TOKENS.color.searchText,
    outline: 'none',
    border: 'none',
  } satisfies CSSProperties,

  menuList: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: TOKENS.spacing.itemGap,
    listStyle: 'none',
    margin: 0,
    padding: 0,
  } satisfies CSSProperties,

  menuItemBase: {
    display: 'flex',
    alignItems: 'center',
    gap: TOKENS.spacing.itemIconGap,
    width: '100%',
    padding: TOKENS.spacing.itemPadding,
    fontSize: TOKENS.typography.itemFontSize,
    color: TOKENS.color.text,
    textDecoration: 'none',
    background: TOKENS.color.transparent,
    border: 'none',
    textAlign: 'left',
    cursor: 'pointer',
    transition: `background ${TOKENS.animation.transitionDuration}`,
    fontFamily: 'DungGeunMo, system-ui, sans-serif',
  } satisfies CSSProperties,

  menuIcon: {
    width: TOKENS.size.menuIconWidth,
    height: 'auto',
    flexShrink: 0,
  } satisfies CSSProperties,
} as const;

// ============================================
// 동적 스타일 생성 함수
// ============================================
/**
 * 오버레이의 열림/닫힘 상태에 따라 표시 여부를 결정한다.
 */
function getOverlayStyle(isMenuOpen: boolean): CSSProperties {
  return {
    ...styles.overlay,
    opacity: isMenuOpen ? 1 : 0,
    pointerEvents: isMenuOpen ? 'auto' : 'none',
    transition: `opacity ${TOKENS.animation.transitionDuration}`,
  };
}

/**
 * 사이드 패널의 슬라이드 진입/퇴장 상태를 결정한다.
 */
function getNavStyle(isMenuOpen: boolean): CSSProperties {
  return {
    ...styles.nav,
    transform: isMenuOpen ? 'translateX(0)' : 'translateX(-100%)',
    transition: `transform ${TOKENS.animation.transitionDuration}`,
  };
}

/**
 * 메뉴 항목의 hover 상태에 따른 배경색을 적용한다.
 */
function getMenuItemStyle(hovered: boolean): CSSProperties {
  return {
    ...styles.menuItemBase,
    background: hovered ? TOKENS.color.itemHover : TOKENS.color.transparent,
  };
}

// ============================================
// 타입 정의
// ============================================
/**
 * 개별 메뉴 링크 컴포넌트에서 사용하는 props 타입
 */
type MenuLinkProps = LinkMenuItem & {
  onClick: () => void;
};

type MenuActionProps = {
  label: string;
  onClick: () => void;
};

// ============================================
// MenuItem 컴포넌트
// ============================================
/**
 * 개별 메뉴 링크 항목을 렌더링한다.
 * 마우스 hover 상태를 내부에서 관리하여 배경 강조를 적용한다.
 */
const MenuLinkItem = memo(function MenuLinkItem({ label, to, onClick }: MenuLinkProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <li>
      <Link
        to={to}
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={getMenuItemStyle(hovered)}
      >
        <img src={navStarImage} alt="" aria-hidden="true" style={styles.menuIcon} />
        {label}
      </Link>
    </li>
  );
});

/**
 * 로그아웃처럼 라우팅이 아닌 동작을 수행하는 메뉴 항목을 렌더링한다.
 */
const MenuActionItem = memo(function MenuActionItem({ label, onClick }: MenuActionProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={getMenuItemStyle(hovered)}
      >
        <img src={navStarImage} alt="" aria-hidden="true" style={styles.menuIcon} />
        {label}
      </button>
    </li>
  );
});

// ============================================
// SideMenu 컴포넌트
// ============================================
/**
 * 햄버거 메뉴 클릭 시 좌측에서 슬라이드되어 나타나는 사이드 메뉴 컴포넌트
 *
 * 구성:
 * 1. 오버레이 - 메뉴가 열렸을 때 배경 클릭으로 닫기 가능
 * 2. 사이드 패널 - 반투명 배경 위에 검색창과 메뉴 목록 표시
 * 3. 메뉴 리스트 - 로그인 상태에 따라 다른 링크와 액션 제공
 */
// 1초 타이머 리렌더에서 SideMenu를 격리 + store 변경 시에만 재렌더
const SideMenu = memo(function SideMenu() {
  /**
   * 전역 UI 스토어에서 메뉴 열림 상태와 닫기 함수를 가져온다.
   */
  const navigate = useNavigate();
  // 필요한 상태/액션만 개별 선택 → 무관한 store 변경 시 리렌더 방지
  const isMenuOpen = useUIStore((state) => state.isMenuOpen);
  const closeMenu = useUIStore((state) => state.closeMenu);
  const openWishModal = useUIStore((state) => state.openWishModal);
  const [isAuthenticated, setIsAuthenticated] = useState(() => hasStoredAccessToken());

  useEffect(() => {
    const syncAuthState = () => {
      setIsAuthenticated(hasStoredAccessToken());
    };

    window.addEventListener('storage', syncAuthState);
    window.addEventListener('focus', syncAuthState);

    return () => {
      window.removeEventListener('storage', syncAuthState);
      window.removeEventListener('focus', syncAuthState);
    };
  }, []);

  const handleClose = useCallback(() => {
    closeMenu();
    setIsAuthenticated(hasStoredAccessToken());
  }, [closeMenu]);

  const handleLogout = useCallback(async () => {
    try {
      await logoutApi();
    } catch {
      // 서버 로그아웃 실패와 무관하게 프론트 인증 상태는 정리한다.
    } finally {
      clearAccessToken();
      setIsAuthenticated(false);
      closeMenu();
      navigate('/login');
    }
  }, [closeMenu, navigate]);

  const handleWishModal = useCallback(() => {
    closeMenu();
    navigate('/');
    openWishModal();
  }, [closeMenu, navigate, openWishModal]);

  const [searchValue, setSearchValue] = useState('');

  const handleSearchKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    const trimmed = searchValue.trim();
    if (trimmed === '') return;
    setSearchValue('');
    closeMenu();
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  }, [searchValue, closeMenu, navigate]);

  // isAuthenticated 변경 시에만 배열 재생성
  const menuItems = useMemo(
    () => isAuthenticated
      ? [...COMMON_MENU_ITEMS, ...AUTH_MENU_ITEMS]
      : [...COMMON_MENU_ITEMS, ...GUEST_MENU_ITEMS],
    [isAuthenticated],
  );

  return (
    <>
      {/* 배경 오버레이
          메뉴가 열렸을 때만 클릭 가능하며, 클릭 시 메뉴를 닫는다. */}
      <div onClick={closeMenu} style={getOverlayStyle(isMenuOpen)} />

      {/* 좌측 사이드 패널
          transform 기반 슬라이드 애니메이션으로 진입/퇴장한다. */}
      <nav style={getNavStyle(isMenuOpen)}>
        {/* 패널 반투명 배경 레이어 */}
        <div style={styles.panelBackground} />

        {/* 검색 영역 */}
        <div style={styles.searchContainer}>
          {/* 돋보기 아이콘 */}
          <svg style={styles.searchIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>

          {/* 검색 입력창 — Enter 시 /search?q= 으로 이동 */}
          <input
            type="text"
            placeholder="검색"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            className="sidemenu-search-input"
            style={styles.searchInput}
          />
        </div>

        {/* 메뉴 항목 리스트 */}
        <ul style={styles.menuList}>
          {menuItems.map((item) => (
            <MenuLinkItem key={item.label} label={item.label} to={item.to} onClick={handleClose} />
          ))}
          <MenuActionItem
            label="소원 빌기"
            onClick={handleWishModal}
          />
          {isAuthenticated ? <MenuActionItem label="로그아웃" onClick={handleLogout} /> : null}
        </ul>
      </nav>
    </>
  );
});

export default SideMenu;
