import { memo, useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logoutApi } from '../../features/auth/api';
import { clearAccessToken, hasStoredAccessToken } from '../../lib/axios';
import { useUIStore } from '../../stores/uiStore';
import navStarImage from '../../assets/images/nav_star.svg';
import { fetchTargetSuggestions, type TargetSuggestion } from '../../features/wishes/api';
import { getPhase } from '../../utils/countdownUtils';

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
  { label: '2026 어스아워', to: '/earthhour-ending' },
  { label: '실시간 순위', to: '/stats' },
  { label: '문의하기', to: '/feedback' },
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

  const [searchValue, setSearchValue] = useState('');

  const [suggestions, setSuggestions] = useState<TargetSuggestion[]>([]);
  const [isSuggestOpen, setIsSuggestOpen] = useState(false);
  const [isSuggestLoading, setIsSuggestLoading] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);

  const debounceRef = useRef<number | null>(null);
  const requestSeqRef = useRef(0);
  const skipSuggestOnceRef = useRef(false);
  const suggestWrapRef = useRef<HTMLDivElement | null>(null);

  const menuItems = useMemo(() => {
    // 어스아워 진행 중(8:30~9:30)에만 어스아워 항목만 표시
    if (getPhase() === 'during') {
      return COMMON_MENU_ITEMS.filter((item) => item.to === '/earthhour');
    }
    return isAuthenticated
      ? [...COMMON_MENU_ITEMS, ...AUTH_MENU_ITEMS]
      : [...COMMON_MENU_ITEMS, ...GUEST_MENU_ITEMS];
  }, [isAuthenticated]);

  useEffect(() => {
    if (skipSuggestOnceRef.current) {
      skipSuggestOnceRef.current = false;
      return;
    }

    const keyword = searchValue.trim();
    if (debounceRef.current) window.clearTimeout(debounceRef.current);

    if (!keyword) {
      setSuggestions([]);
      setIsSuggestOpen(false);
      setActiveSuggestionIndex(-1);
      setIsSuggestLoading(false);
      return;
    }

    debounceRef.current = window.setTimeout(async () => {
      const seq = ++requestSeqRef.current;
      setIsSuggestLoading(true);
      try {
        const list = await fetchTargetSuggestions(keyword, 3);
        if (seq !== requestSeqRef.current) return;
        setSuggestions(list);
        setIsSuggestOpen(list.length > 0);
        setActiveSuggestionIndex(list.length > 0 ? 0 : -1);
      } finally {
        if (seq === requestSeqRef.current) setIsSuggestLoading(false);
      }
    }, 250);

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [searchValue]);

  useEffect(() => {
    const handleDocMouseDown = (e: MouseEvent) => {
      if (!suggestWrapRef.current) return;
      if (!suggestWrapRef.current.contains(e.target as Node)) {
        setIsSuggestOpen(false);
      }
    };

    document.addEventListener('mousedown', handleDocMouseDown);
    return () => document.removeEventListener('mousedown', handleDocMouseDown);
  }, []);

  const handleSearchSubmit = useCallback(() => {
    const trimmed = searchValue.trim();
    if (trimmed === '') return;
    setSearchValue('');
    setSuggestions([]);
    setIsSuggestOpen(false);
    setActiveSuggestionIndex(-1);
    closeMenu();
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  }, [searchValue, closeMenu, navigate]);

  const handleSelectSuggestion = useCallback((item: TargetSuggestion) => {
    skipSuggestOnceRef.current = true;
    setSearchValue(item.name);
    setIsSuggestOpen(false);
    setActiveSuggestionIndex(-1);
  }, []);

  const handleSearchKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && suggestions.length > 0) {
      e.preventDefault();
      setIsSuggestOpen(true);
      setActiveSuggestionIndex((prev) => {
        if (prev < 0) return 0;
        if (e.key === 'ArrowDown') return (prev + 1) % suggestions.length;
        return prev <= 0 ? suggestions.length - 1 : prev - 1;
      });
      return;
    }

    if (e.key === 'Enter') {
      if (isSuggestOpen && activeSuggestionIndex >= 0 && suggestions[activeSuggestionIndex]) {
        e.preventDefault();
        const selected = suggestions[activeSuggestionIndex];
        setSearchValue('');
        setSuggestions([]);
        setIsSuggestOpen(false);
        setActiveSuggestionIndex(-1);
        closeMenu();
        navigate(`/search?q=${encodeURIComponent(selected.name)}`);
        return;
      }
      e.preventDefault();
      handleSearchSubmit();
      return;
    }

    if (e.key === 'Escape') {
      setIsSuggestOpen(false);
    }
  }, [suggestions, isSuggestOpen, activeSuggestionIndex, handleSearchSubmit, closeMenu, navigate]);

  return (
    <>
      {/* 배경 오버레이 */}
      <div
        onClick={closeMenu}
        className={`fixed inset-0 z-[57] transition-opacity duration-300 ${isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
      />

      {/* 좌측 사이드 패널 */}
      <nav
        className={`fixed top-0 left-0 z-[58] flex flex-col h-full transition-transform duration-300 w-[70vw] pt-[15vw] md:w-[35vw] md:pt-[8.75vw] lg:w-[15vw] lg:pt-[5vw] gap-[1.5vw] md:gap-[0.88vw] lg:gap-[0.5vw] ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* 패널 반투명 배경 */}
        <div className="absolute inset-0 opacity-95 pointer-events-none" style={{ background: 'var(--color-panel-bg)' }} />

        {/* 검색 영역 */}
        <div ref={suggestWrapRef} className="relative flex items-center border border-white bg-white mt-[2.7vw] mb-[3vw] p-[1.5vw_2.25vw] gap-[1.5vw] md:mt-[1.58vw] md:mb-[1.75vw] md:p-[0.88vw_1.3vw] md:gap-[0.88vw] lg:mt-[0.9vw] lg:mb-[1vw] lg:p-[0.5vw_0.75vw] lg:gap-[0.5vw]">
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
            placeholder="검색어"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            onFocus={() => {
              if (suggestions.length > 0) setIsSuggestOpen(true);
            }}
            className="sidemenu-search-input w-full bg-transparent outline-none border-none text-[rgb(147,147,147)] text-[4vw] md:text-[2vw] lg:text-[0.9vw]"
          />
          {isSuggestOpen && (isSuggestLoading || suggestions.length > 0) && (
              <div className="absolute left-0 right-0 top-[calc(100%+0.4vw)] z-30 border border-white bg-white">                                             
              {isSuggestLoading ? (
                <div className="w-full text-left   px-[2.25vw] py-[1.5vw] text-[4vw] md:px-[1.3vw] md:py-[0.88vw] md:text-[2vw] lg:px-[0.75vw] lg:py-[0.28vw] lg:text-[0.9vw] text-[#2a2535]">
                  불러오는 중...
                </div>
              ) : suggestions.length === 0 ? null : (
                suggestions.map((item, idx) => (
                  <button
                    key={`${item.targetId}-${item.name}`}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectSuggestion(item);
                    }}
                    onMouseEnter={() => setActiveSuggestionIndex(idx)}
                    className={`w-full text-left px-[2.25vw] py-[0.8vw] md:px-[1.3vw] md:py-[0.48vw] lg:px-[0.75vw] lg:py-[0.28vw] text-[4vw] md:text-[2vw] lg:text-[0.9vw] text-[#2a2535] ${
    idx === activeSuggestionIndex ? 'bg-gray-200' : ''}`}
                  >
                    {item.name}
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* 메뉴 항목 리스트 */}
        <ul className="relative flex flex-col list-none m-0 p-0 gap-[0.9vw] md:gap-[0.53vw] lg:gap-[0.3vw]">
          {menuItems.map((item) => (
            <MenuLinkItem key={item.label} label={item.label} to={item.to} onClick={handleClose} />
          ))}
          {isAuthenticated ? <MenuActionItem label="로그아웃" onClick={handleLogout} /> : null}
        </ul>
      </nav>
    </>
  );
});

export default SideMenu;
