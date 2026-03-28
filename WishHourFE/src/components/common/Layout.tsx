import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { isStandalonePath } from '../../app/router/isStandalonePath';
import { isEarthHourActive } from '../../utils/countdownUtils';
import Header from './Header';
import SideMenu from './SideMenu';
import CityBackground from '../../sections/home/CityBackground';
import WishFloatingButton from './WishFloatingButton';

// OAuth 콜백은 어스아워 중에도 기술적으로 동작해야 하므로 제외
const AUTH_CALLBACK_PATHS = [
  '/auth/kakao/callback',
  '/auth/google/callback',
  '/auth/naver/callback',
];

export default function Layout() {
  const { pathname } = useLocation();
  const isStandalonePage = isStandalonePath(pathname);

  // 8:30 이후 — auth 콜백과 earthhour 자체를 제외한 모든 경로를 /earthhour로 리다이렉트
  if (
    isEarthHourActive() &&
    pathname !== '/earthhour' &&
    !AUTH_CALLBACK_PATHS.includes(pathname)
  ) {
    return <Navigate to="/earthhour" replace />;
  }

  if (isStandalonePage) {
    return (
      <>
        <Outlet />
        {/* 어스아워 기간(8:30 이후)에는 별 버튼 숨김 */}
        {!isEarthHourActive() && <WishFloatingButton />}
      </>
    );
  }

  return (
    <div
      style={{
        width: '100%',
        minHeight: '100dvh',
        height: '100dvh',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(to bottom, #453967 24%, #6b526e 100%)',
        color: '#fff',
      }}
    >
      <CityBackground />
      <Header />
      <SideMenu />

      <main
        style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          padding: '100px 24px 0',
        }}
      >
        <Outlet />
      </main>

    </div>
  );
}
