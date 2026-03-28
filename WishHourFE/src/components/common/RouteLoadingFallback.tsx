import { useLocation } from 'react-router-dom';
import { isStandalonePath } from '../../app/router/isStandalonePath';

export default function RouteLoadingFallback() {
  const { pathname } = useLocation();
  const fullscreen = isStandalonePath(pathname);

  return (
    <div
      style={{
        minHeight: fullscreen ? '100dvh' : 'calc(100dvh - 140px)',
        width: '100%',
        display: 'grid',
        placeItems: 'center',
        padding: fullscreen ? '32px 20px' : '24px 0 48px',
        background: fullscreen
          ? 'linear-gradient(to bottom, #453967 24%, #6b526e 100%)'
          : 'transparent',
        color: '#fff',
      }}
    >
      <div
        style={{
          width: 'min(100%, 320px)',
          padding: '24px 20px',
          borderRadius: '24px',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          background: 'rgba(25, 18, 45, 0.82)',
          boxShadow: '0 18px 40px rgba(12, 7, 25, 0.35)',
          textAlign: 'center',
          backdropFilter: 'blur(10px)',
        }}
      >
        <div
          style={{
            fontFamily: 'STARGAZE, sans-serif',
            fontSize: '24px',
            letterSpacing: '0.08em',
            color: '#ECC497',
          }}
        >
          LOADING
        </div>
        <p
          style={{
            margin: '12px 0 0',
            fontSize: '15px',
            lineHeight: 1.6,
            color: 'rgba(255, 255, 255, 0.82)',
          }}
        >
          페이지를 불러오는 중입니다.
        </p>
        <div className="route-loading__dots" aria-hidden="true">
          <span className="route-loading__dot" />
          <span className="route-loading__dot" />
          <span className="route-loading__dot" />
        </div>
      </div>
    </div>
  );
}
