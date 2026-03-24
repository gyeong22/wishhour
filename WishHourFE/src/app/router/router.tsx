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
import ShareWishPage from '../../pages/ShareWishPage';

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
      {
        path: 'w/:token',
        element: <ShareWishPage />,
      },
    ],
  },
]);
