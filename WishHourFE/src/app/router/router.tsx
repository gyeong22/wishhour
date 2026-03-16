import { createBrowserRouter } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import HomePage from '../../pages/HomePage';
import LoginPage from '../../pages/LoginPage';
import MyPage from '../../pages/MyPage';
import NotFoundPage from '../../pages/NotFoundPage';
import SearchPage from '../../pages/SearchPage';
import SignupPage from '../../pages/SignupPage';
import WishDetailPage from '../../pages/WishDetailPage';
import WishPage from '../../pages/WishPage';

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
        path: 'signup',
        element: <SignupPage />,
      },
      {
        path: 'wishes',
        element: <WishPage />,
      },
      {
        path: 'wish/:wishId',
        element: <WishDetailPage />,
      },
    ],
  },
]);
