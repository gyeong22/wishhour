import { type KeyboardEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import FormCard from '../components/ui/FormCard';
import Input from '../components/ui/Input';
import { loginApi } from '../features/auth/api';
import { AUTO_LOGIN_KEY, storeAccessToken } from '../lib/axios';

const SAVED_EMAIL_KEY = 'savedLoginEmail';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [saveEmail, setSaveEmail] = useState(false);
  const [autoLogin, setAutoLogin] = useState(false);

  useEffect(() => {
    const savedEmail = window.localStorage.getItem(SAVED_EMAIL_KEY);
    const savedAutoLogin = window.localStorage.getItem(AUTO_LOGIN_KEY) === 'true';

    if (savedEmail) {
      setEmail(savedEmail);
      setSaveEmail(true);
    }

    setAutoLogin(savedAutoLogin);
  }, []);

  const handleLoginKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') {
      return;
    }

    event.preventDefault();
    void handleLogin();
  };

  const handleLogin = async () => {
    try {
      const result = await loginApi({ email, password });

      if (result.success && result.data) {
        const accessToken =
          'accessToken' in result.data ? result.data.accessToken : result.data.access_token;

        if (accessToken) {
          storeAccessToken(accessToken, autoLogin);
        }

        if (saveEmail) {
          window.localStorage.setItem(SAVED_EMAIL_KEY, email);
        } else {
          window.localStorage.removeItem(SAVED_EMAIL_KEY);
        }

        navigate('/');
        return;
      }

      setMessage(result.message ?? '로그인에 실패했습니다.');
    } catch (error) {
      console.error('로그인 요청 실패:', error);
      setMessage('로그인 중 오류가 발생했습니다.');
    }
  };

  return (
    <CityBackground fixedToViewport contentClassName="flex min-h-screen flex-col pb-44">
      <Header showTitle={false} />
      <SideMenu />
      <button type="button" aria-label="메뉴" className="hidden">
        <span className="block h-[4px] w-[27px] rounded-full bg-text-accent" />
        <span className="ml-[5px] block h-[4px] w-[27px] rounded-full bg-text-accent" />
        <span className="block h-[4px] w-[27px] rounded-full bg-text-accent" />
      </button>

      <div className="relative z-10 mx-auto flex w-full flex-1 flex-col items-center px-4 pt-[calc(5vh+6vw)] sm:px-6">
        <h1
          id="project-title"
          className="fixed left-1/2 top-[2.5vh] z-20 -translate-x-1/2 whitespace-nowrap text-center text-[6vw] font-[300] tracking-[0.2vw] text-text-white"
        >
          WISH HOUR
        </h1>

        <FormCard className="w-full max-w-[380px] border border-white/70 bg-white/55 px-6 py-8 sm:px-7 sm:py-9">
          <h2 className="mb-8 text-center font-ui text-billboard text-text-main">로그인</h2>

          <Input
            id="email"
            label="이메일"
            type="email"
            value={email}
            onChange={setEmail}
            onKeyDown={handleLoginKeyDown}
            className="gap-1.5 sm:gap-2"
            labelClassName="w-14 text-left sm:w-16"
            inputClassName="w-[240px]"
          />
          <Input
            id="password"
            label="비밀번호"
            type="password"
            value={password}
            onChange={setPassword}
            onKeyDown={handleLoginKeyDown}
            className="gap-1.5 sm:gap-2"
            labelClassName="w-14 whitespace-nowrap text-left sm:w-16"
            inputClassName="w-[240px]"
          />

          <div className="-mt-1 mb-5 flex justify-end sm:mb-6">
            <button
              type="button"
              onClick={() => navigate('/password-reset')}
              className="font-ui text-xs text-text-main underline underline-offset-2 transition hover:brightness-90"
            >
              비밀번호 찾기
            </button>
          </div>

          <div className="mb-6 flex items-center justify-end gap-3 text-xs text-text-main sm:mb-7">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={saveEmail}
                onChange={(event) => setSaveEmail(event.target.checked)}
                className="h-3 w-3 appearance-none rounded-[1px] border border-window-mid/70 bg-white/70 checked:border-window-center checked:bg-window-center"
              />
              아이디 저장
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={autoLogin}
                onChange={(event) => setAutoLogin(event.target.checked)}
                className="h-3 w-3 appearance-none rounded-[1px] border border-window-mid/70 bg-white/70 checked:border-window-center checked:bg-window-center"
              />
              자동로그인
            </label>
          </div>

          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="h-11 w-[100px] rounded bg-[#D9D9D9] font-ui text-base text-text-main transition hover:brightness-95"
            >
              회원가입
            </button>
            <button
              type="button"
              onClick={handleLogin}
              className="h-11 w-[100px] rounded bg-window-center font-ui text-base text-text-main transition hover:brightness-105"
            >
              로그인
            </button>
          </div>

          <div className="my-5 border-t border-white/70" />

          <div className="flex items-center justify-center gap-6">
            <button
              type="button"
              aria-label="네이버 로그인"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25c322] text-sm font-bold text-white"
            >
              N
            </button>
            <button
              type="button"
              aria-label="카카오 로그인"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fee500] text-sm font-bold text-[#3c1e1e]"
            >
              K
            </button>
            <button
              type="button"
              aria-label="구글 로그인"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-bold text-[#4285f4]"
            >
              G
            </button>
          </div>

          {message ? <p className="mt-5 text-center font-ui text-sm text-text-main">{message}</p> : null}
        </FormCard>
      </div>
    </CityBackground>
  );
}
