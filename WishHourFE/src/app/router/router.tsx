import { lazy, Suspense, type ComponentType } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import NotFoundPage from '../../pages/NotFoundPage';
import RouteLoadingFallback from '../../components/common/RouteLoadingFallback';

function lazyPage(load: () => Promise<{ default: ComponentType<any> }>) {
  const Component = lazy(load);

  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Component />
    </Suspense>
  );
}

const isStatsPreviewEnabled =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_STATS_PREVIEW === 'true';

/**
 * 통계 preview는 정식 사용자 기능이 아니라
 * 개발/검증 중 숫자를 눈으로 확인하는 숨김 route다.
 *
 * 원칙:
 * - 기존 공개 route는 그대로 유지한다.
 * - Home / EarthHour 등 기존 화면 코드는 건드리지 않는다.
 * - preview는 메뉴에 노출하지 않는다.
 * - dev에서는 기본 활성화한다.
 * - 운영/스테이징에서는 env flag를 켠 경우에만 등록한다.
 *
 * 이 route는 "실제 서비스용 통계 상세화면"이 아니다.
 * 목적은 아래 두 가지다.
 * 1. 개발자가 시간대별/나라별/카테고리별 숫자를 빠르게 눈검사하기
 * 2. 팀원이 필요할 때 주소를 직접 입력해서 응답 형태를 함께 확인하기
 *
 * 운영/스테이징에서 잠깐 열고 싶다면:
 * - `VITE_ENABLE_STATS_PREVIEW=true`
 */
const previewRoutes = isStatsPreviewEnabled
  ? [
      {
        path: '__preview/stats',
        element: lazyPage(() => import('../../pages/StatsPreviewPage')),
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
        element: lazyPage(() => import('../../pages/HomePage')),
      },
      {
        path: 'search',
        element: lazyPage(() => import('../../pages/SearchPage')),
      },
      {
        path: 'mypage',
        element: lazyPage(() => import('../../pages/MyPage')),
      },
      {
        path: 'stats',
        element: lazyPage(() => import('../../pages/Stats')),
      },  
      {                                                                                                                                               
        path: 'earthhour-ending',                                                                                                                     
        element: lazyPage(() => import('../../pages/EarthHourEnding')),                                                                               
      },  
      {
        path: 'analysis',
        element: lazyPage(() => import('../../pages/AnalysisPage')),
      },
      {
        path: 'login',
        element: lazyPage(() => import('../../pages/LoginPage')),
      },
      {
        path: 'auth/kakao/callback',
        element: lazyPage(() => import('../../pages/KakaoLoginCallbackPage')),
      },
      {
        path: 'password-reset',
        element: lazyPage(() => import('../../pages/PasswordResetPage')),
      },
      {
        path: 'signup',
        element: lazyPage(() => import('../../pages/SignupPage')),
      },
      {
        path: 'wish/:wishId',
        element: lazyPage(() => import('../../pages/WishDetailPage')),
      },
      {
        path: 'earthhour',
        element: lazyPage(() => import('../../pages/EarthHourPage')),
      },
      {
        path: 'feedback',
        element: lazyPage(() => import('../../pages/FeedbackPage')),
      },
      {
        path: 'auth/naver/callback',
        element: lazyPage(() => import('../../pages/NaverLoginCallbackPage')),
      },
      {
        path: 'auth/google/callback',
        element: lazyPage(() => import('../../pages/GoogleLoginCallbackPage')),
      },
      ...previewRoutes,
      {
        path: 'w/:token',
        element: lazyPage(() => import('../../pages/ShareWishPage')),
      },
      ...previewRoutes,
    ],
  },
]);
