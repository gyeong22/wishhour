import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { refreshAccessToken } from '../lib/axios';

const LOGIN_REDIRECT_KEY = 'login_redirect_path';

function consumeRedirectPath() {
  const storedRedirect = window.sessionStorage.getItem(LOGIN_REDIRECT_KEY);
  window.sessionStorage.removeItem(LOGIN_REDIRECT_KEY);

  if (!storedRedirect || !storedRedirect.startsWith('/') || storedRedirect.startsWith('//')) {
    return '/';
  }

  return storedRedirect;
}

export default function NaverLoginCallbackPage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('로그인 처리 중입니다.');

  useEffect(() => {
    let isMounted = true;

    const completeLogin = async () => {
      try {
        const accessToken = await refreshAccessToken();

        if (!accessToken) {
          throw new Error('Missing access token');
        }

        navigate(consumeRedirectPath(), { replace: true });
      } catch {
        if (!isMounted) {
          return;
        }

        setMessage('네이버 로그인 처리에 실패했습니다. 다시 시도해 주세요.');
      }
    };

    void completeLogin();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#453967] px-6 text-center text-white">
      <p className="font-ui text-base md:text-xl">{message}</p>
    </div>
  );
}
