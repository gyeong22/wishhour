import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { isStandalonePath } from '../../app/router/isStandalonePath';
import { getPhase } from '../../utils/countdownUtils';
import Header from './Header';
import SideMenu from './SideMenu';
import CityBackground from '../../sections/home/CityBackground';
import WishFloatingButton from './WishFloatingButton';

// 어스아워 진행 중에도 접근 허용할 경로
const EARTH_HOUR_ALLOWED_PATHS = [
  '/earthhour',
  '/analysis',
  '/auth/kakao/callback',
  '/auth/google/callback',
  '/auth/naver/callback',
];

export default function Layout() {
  const { pathname } = useLocation();
  const isStandalonePage = isStandalonePath(pathname);

  // 어스아워 진행 중(8:30~9:30)에만 /earthhour로 리다이렉트
  // 9:30 이후(ended)에는 정상 접근 허용
  if (
    getPhase() === 'during' &&
    !EARTH_HOUR_ALLOWED_PATHS.includes(pathname)
  ) {
    return <Navigate to="/earthhour" replace />;
  }

  if (isStandalonePage) {
    return (
      <>
        <Outlet />
        {/* 어스아워 진행 중(8:30~9:30)에는 별 버튼 숨김 */}
        {getPhase() !== 'during' && <WishFloatingButton />}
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
