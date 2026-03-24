import { createBrowserRouter } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import HomePage from '../../pages/HomePage';
import LoginPage from '../../pages/LoginPage';
import MyPage from '../../pages/MyPage';
import NotFoundPage from '../../pages/NotFoundPage';
import PasswordResetPage from '../../pages/PasswordResetPage';
import SearchPage from '../../pages/SearchPage';
import SignupPage from '../../pages/SignupPage';
import WishDetailPage from '../../pages/WishDetailPage';
import EarthHourPage from '../../pages/EarthHourPage';
import StatsPreviewPage from '../../pages/StatsPreviewPage';

const isStatsPreviewEnabled =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_STATS_PREVIEW === 'true';

/**
 * 현재 stats FE helper는 준비되어 있지만,
 * 통계 화면을 어느 페이지에 노출할지는 아직 확정되지 않았다.
 *
 * 그래서 router에는 public stats route를 바로 추가하지 않고,
 * Home / EarthHour 등 기존 화면에 필요한 숫자를 점진적으로 연결하는 방향으로 둔다.
 *
 * 단, 개발 중 숫자를 계속 눈으로 확인할 필요가 있어서
 * dev 환경에서만 열리는 숨김 미리보기 route를 하나 둔다.
 *
 * 이 route는 "실제 서비스용 통계 상세화면"이 아니다.
 * 목적은 아래 두 가지다.
 * 1. 개발자가 시간대별/나라별/카테고리별 숫자를 빠르게 눈검사하기
 * 2. 팀원이 필요할 때 주소를 직접 입력해서 응답 형태를 함께 확인하기
 *
 * 따라서
 * - 메뉴에는 노출하지 않고
 * - production에서는 env flag를 켠 경우에만 route를 등록하며
 * - 디자인/정책이 확정된 정식 stats page와는 분리해서 취급한다.
 *
 * 운영/스테이징에서 잠깐 열고 싶다면:
 * - `VITE_ENABLE_STATS_PREVIEW=true`
 *
 * 기본값은 비활성화다.
 */
const previewRoutes = isStatsPreviewEnabled
  ? [
      {
        path: '__preview/stats',
        element: <StatsPreviewPage />,
      },
    ]
  : [];

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <NotFoundPage />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'search',
        element: <SearchPage />,
      },
      {
        path: 'mypage',
        element: <MyPage />,
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'password-reset',
        element: <PasswordResetPage />,
      },
      {
        path: 'signup',
        element: <SignupPage />,
      },
      {
        path: 'wish/:wishId',
        element: <WishDetailPage />,
      },
      {
        path: 'earthhour',
        element: <EarthHourPage />,
      },
      ...previewRoutes,
    ],
  },
]);
