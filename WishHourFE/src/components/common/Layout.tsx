import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import SideMenu from './SideMenu';
import CityBackground from '../../sections/home/CityBackground';

export default function Layout() {
  const { pathname } = useLocation();
  const isStandalonePage =
    pathname === '/login' ||
    pathname === '/auth/kakao/callback' ||
    pathname === '/password-reset' ||
    pathname === '/signup' ||
    pathname === '/mypage' ||
    pathname === '/earthhour' ||
    pathname === '/feedback' ||
    pathname === '/search' ||
    pathname.startsWith('/wish/');

  if (isStandalonePage) {
    return <Outlet />;
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100vh',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(to bottom, #453967 24%, #8A688D 100%)',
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
