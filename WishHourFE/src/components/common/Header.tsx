import { useUIStore } from '../../stores/uiStore';

export default function Header() {
  const toggleMenu = useUIStore((s) => s.toggleMenu);

  return (
    <header
      style={{
        position: 'relative',
        zIndex: 3,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '20px 24px',
      }}
    >
      <button
        type="button"
        onClick={toggleMenu}
        style={{
          background: 'transparent',
          border: 'none',
          color: '#f7d9a7',
          fontSize: '28px',
          cursor: 'pointer',
        }}
      >
        ☰
      </button>

      <div
        id="project-title"
        style={{
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          fontSize: '96px',
          letterSpacing: '6px',
          fontWeight: 300,
        }}
      >
        WISH HOUR
      </div>
    </header>
  );
}