import { Link } from 'react-router-dom';
import { useUIStore } from '../../stores/uiStore';

const menuItems = [
  { label: '프로젝트 소개', to: '/' },
  { label: '실시간 소원', to: '/' },
  { label: '전세계 통계', to: '/' },
  { label: '로그인', to: '/login' },
  { label: '회원가입', to: '/signup' },
];

export default function SideMenu() {
  const { isMenuOpen, closeMenu } = useUIStore();

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${
          isMenuOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={closeMenu}
      />

      {/* Side Panel */}
      <nav
        className={`fixed top-0 left-0 z-50 flex h-full w-64 flex-col gap-2 bg-[var(--color-panel-bg)] px-5 pt-20 backdrop-blur-sm transition-transform duration-300 ${
          isMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Search Input */}
        <div className="mb-4 flex items-center gap-2 rounded-md border border-white/20 bg-white/10 px-3 py-2">
          <svg
            className="h-4 w-4 shrink-0 text-white/60"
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
          <input
            type="text"
            placeholder="검색"
            className="w-full bg-transparent text-sm text-white placeholder-white/50 outline-none"
          />
        </div>

        {/* Menu Items */}
        <ul className="flex flex-col gap-1">
          {menuItems.map((item) => (
            <li key={item.label}>
              <Link
                to={item.to}
                onClick={closeMenu}
                className="flex items-center gap-3 rounded-md px-3 py-3 text-base text-white/90 transition-colors hover:bg-white/10"
              >
                {/* Star placeholder - 나중에 SVG로 교체 */}
                <span className="text-[var(--color-text-accent)]">✦</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}