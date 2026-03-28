import { Outlet, useLocation } from 'react-router-dom';
import { isStandalonePath } from '../../app/router/isStandalonePath';
import Header from './Header';
import SideMenu from './SideMenu';
import CityBackground from '../../sections/home/CityBackground';
import WishFloatingButton from './WishFloatingButton';

export default function Layout() {
  const { pathname } = useLocation();
  const isStandalonePage = isStandalonePath(pathname);

  if (isStandalonePage) {
    return (
      <>
        <Outlet />
        {/* 홈 외 모든 페이지에 표시되는 소원빌기 플로팅 버튼 */}
        <WishFloatingButton />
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
