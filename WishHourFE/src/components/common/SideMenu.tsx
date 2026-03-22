import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logoutApi } from '../../features/auth/api';
import { clearAccessToken, hasStoredAccessToken } from '../../lib/axios';
import { useUIStore } from '../../stores/uiStore';
import navStarImage from '../../assets/images/nav_star.svg';

// ============================================
// 메뉴 항목 데이터
// ============================================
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
// MenuItem 컴포넌트
// ============================================
type MenuLinkProps = LinkMenuItem & {
  onClick: () => void;
};

type MenuActionProps = {
  label: string;
  onClick: () => void;
};

const menuItemClassName =
  'flex items-center w-full no-underline bg-transparent border-none text-left cursor-pointer transition hover:bg-white/10 font-ui text-[rgba(255,255,255,0.9)] gap-[3vw] p-[3vw_3.75vw] text-[4.5vw] md:gap-[1.4vw] md:p-[1.4vw_1.75vw] md:text-[2.2vw] lg:gap-[0.6vw] lg:p-[0.6vw_0.75vw] lg:text-[1vw]';

const menuIconClassName =
  'shrink-0 h-auto w-[6vw] md:w-[3.5vw] lg:w-[2em]';

const MenuLinkItem = memo(function MenuLinkItem({ label, to, onClick }: MenuLinkProps) {
  return (
    <li>
      <Link to={to} onClick={onClick} className={menuItemClassName}>
        <img src={navStarImage} alt="" aria-hidden="true" className={menuIconClassName} />
        {label}
      </Link>
    </li>
  );
});

const MenuActionItem = memo(function MenuActionItem({ label, onClick }: MenuActionProps) {
  return (
    <li>
      <button type="button" onClick={onClick} className={menuItemClassName}>
        <img src={navStarImage} alt="" aria-hidden="true" className={menuIconClassName} />
        {label}
      </button>
    </li>
  );
});

// ============================================
// SideMenu 컴포넌트
// ============================================
const SideMenu = memo(function SideMenu() {
  const navigate = useNavigate();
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

  const menuItems = useMemo(
    () => isAuthenticated
      ? [...COMMON_MENU_ITEMS, ...AUTH_MENU_ITEMS]
      : [...COMMON_MENU_ITEMS, ...GUEST_MENU_ITEMS],
    [isAuthenticated],
  );

  return (
    <>
      {/* 배경 오버레이 */}
      <div
        onClick={closeMenu}
        className={`fixed inset-0 z-[40] transition-opacity duration-300 ${isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
      />

      {/* 좌측 사이드 패널 */}
      <nav
        className={`fixed top-0 left-0 z-[50] flex flex-col h-full transition-transform duration-300 w-[70vw] pt-[15vw] md:w-[35vw] md:pt-[8.75vw] lg:w-[15vw] lg:pt-[5vw] gap-[1.5vw] md:gap-[0.88vw] lg:gap-[0.5vw] ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* 패널 반투명 배경 */}
        <div className="absolute inset-0 opacity-95 pointer-events-none" style={{ background: 'var(--color-panel-bg)' }} />

        {/* 검색 영역 */}
        <div className="relative flex items-center border border-white bg-white mt-[2.7vw] mb-[3vw] p-[1.5vw_2.25vw] gap-[1.5vw] md:mt-[1.58vw] md:mb-[1.75vw] md:p-[0.88vw_1.3vw] md:gap-[0.88vw] lg:mt-[0.9vw] lg:mb-[1vw] lg:p-[0.5vw_0.75vw] lg:gap-[0.5vw]">
          <svg
            className="shrink-0 text-[rgb(147,147,147)] w-[3vw] h-[3vw] md:w-[1.75vw] md:h-[1.75vw] lg:w-[1vw] lg:h-[1vw]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>

          <input
            type="text"
            placeholder="검색"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            className="sidemenu-search-input w-full bg-transparent outline-none border-none text-[rgb(147,147,147)] text-[4vw] md:text-[2vw] lg:text-[0.9vw]"
          />
        </div>

        {/* 메뉴 항목 리스트 */}
        <ul className="relative flex flex-col list-none m-0 p-0 gap-[0.9vw] md:gap-[0.53vw] lg:gap-[0.3vw]">
          {menuItems.map((item) => (
            <MenuLinkItem key={item.label} label={item.label} to={item.to} onClick={handleClose} />
          ))}
          <MenuActionItem label="소원 빌기" onClick={handleWishModal} />
          {isAuthenticated ? <MenuActionItem label="로그아웃" onClick={handleLogout} /> : null}
        </ul>
      </nav>
    </>
  );
});

export default SideMenu;