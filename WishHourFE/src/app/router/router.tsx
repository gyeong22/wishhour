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
import FeedbackPage from '../../pages/FeedbackPage';
import KakaoLoginCallbackPage from '../../pages/KakaoLoginCallbackPage';
import NaverLoginCallbackPage from '../../pages/NaverLoginCallbackPage';
import StatsPreviewPage from '../../pages/StatsPreviewPage';

const isStatsPreviewEnabled =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_STATS_PREVIEW === 'true';

/**
 * 통계 preview는 정식 사용자 기능이 아니라
 * 개발/검증 중 숫자를 눈으로 확인하는 숨김 route다.
 *
 * 원칙:
 * - 기존 공개 route는 그대로 유지한다.
 * - preview는 메뉴에 노출하지 않는다.
 * - dev에서는 기본 활성화한다.
 * - 운영/스테이징에서는 env flag를 켠 경우에만 등록한다.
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
        path: 'auth/kakao/callback',
        element: <KakaoLoginCallbackPage />,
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
      {
        path: 'feedback',
        element: <FeedbackPage />,
      },
      {
        path: 'auth/naver/callback',
        element: <NaverLoginCallbackPage />,
      },
      ...previewRoutes,
    ],
  },
]);
