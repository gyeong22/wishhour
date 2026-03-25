import { type KeyboardEvent, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import FormCard from '../components/ui/FormCard';
import GoldButton from '../components/ui/GoldButton';
import Input from '../components/ui/Input';
import { loginApi } from '../features/auth/api';
import { storeAccessToken } from '../lib/axios';
import axios from 'axios';
import type { ApiResponse } from '../features/auth/types';

const SAVED_EMAIL_KEY = 'savedLoginEmail';
const LOGIN_REDIRECT_KEY = 'login_redirect_path';

const kakaoClientId = import.meta.env.VITE_KAKAO_CLIENT_ID;
const kakaoRedirectUri = import.meta.env.VITE_KAKAO_REDIRECT_URI;
const KAKAO_AUTH_URL =
  `https://kauth.kakao.com/oauth/authorize?client_id=${encodeURIComponent(kakaoClientId)}` +
  `&redirect_uri=${encodeURIComponent(kakaoRedirectUri)}` +
  '&response_type=code';

const naverClientId = import.meta.env.VITE_NAVER_CLIENT_ID;
const naverRedirectUri = import.meta.env.VITE_NAVER_REDIRECT_URI;


const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const googleRedirectUri = import.meta.env.VITE_GOOGLE_REDIRECT_URI;

const createNaverState = () => crypto.randomUUID();


const createGoogleState = () => crypto.randomUUID();

function resolveRedirectPath(rawRedirect: string | null) {
  if (!rawRedirect) {
    return '/';
  }

  if (!rawRedirect.startsWith('/') || rawRedirect.startsWith('//')) {
    return '/';
  }

  return rawRedirect;
}


export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState(() => window.localStorage.getItem(SAVED_EMAIL_KEY) ?? '');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [saveEmail, setSaveEmail] = useState(() => Boolean(window.localStorage.getItem(SAVED_EMAIL_KEY)));
  const redirectPath = resolveRedirectPath(searchParams.get('redirect'));

  const persistLoginRedirect = () => {
    if (redirectPath === '/') {
      window.sessionStorage.removeItem(LOGIN_REDIRECT_KEY);
      return;
    }

    window.sessionStorage.setItem(LOGIN_REDIRECT_KEY, redirectPath);
  };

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
          storeAccessToken(accessToken);
        }

        if (saveEmail) {
          window.localStorage.setItem(SAVED_EMAIL_KEY, email);
        } else {
          window.localStorage.removeItem(SAVED_EMAIL_KEY);
        }

        window.sessionStorage.removeItem(LOGIN_REDIRECT_KEY);
        navigate(redirectPath, { replace: true });
        return;
      }

      setMessage(result.message ?? '로그인에 실패했습니다.');
    } catch (error) {
    console.error('로그인 요청 실패:', error);

    if (axios.isAxiosError<ApiResponse<null>>(error)) {
      const serverMessage = error.response?.data?.message;
      setMessage(serverMessage ?? '로그인에 실패했습니다.');
      return;
    }

    setMessage('로그인 중 오류가 발생했습니다.');
  }};

  return (
    <CityBackground fixedToViewport contentClassName="flex min-h-dvh flex-col pb-[12.22vw]">
      <Header showTitle={false} />
      <SideMenu />
      <button type="button" aria-label="메뉴" className="hidden">
        <span className="block h-1 w-6.75 rounded-full bg-text-accent" />
        <span className="ml-1.25 block h-1 w-6.75 rounded-full bg-text-accent" />
        <span className="block h-1 w-6.75 rounded-full bg-text-accent" />
      </button>

      {/* ============================================ */}
      {/* 메인 컨텐츠 영역                              */}
      {/* ============================================ */}
      <div className="relative z-10 mx-auto flex w-full flex-1 flex-col items-center px-[4.7vw] pt-[calc(5vh+17vw)] md:px-[2.8vw] md:pt-[calc(5vh+10vw)] lg:px-[1.67vw] lg:pt-[calc(5vh+6vw)]">
        <button
          type="button"
          id="project-title"
          onClick={() => navigate('/')}
          className="fixed left-1/2 top-[2.5vh] z-20 -translate-x-1/2 cursor-pointer border-none bg-transparent p-0 whitespace-nowrap text-center text-[12vw] font-light tracking-[0.2vw] text-text-white md:text-[8vw] lg:text-[6vw]"
        >
          WISH HOUR
        </button>

        {/* ============================================ */}
        {/* 로그인 카드                                   */}
        {/* 비율 기준: 데스크톱 26.39vw → 태블릿 ×1.7 → 모바일 ×2.84 */}
        {/* ============================================ */}
        <FormCard
          className="login-card w-full max-w-[75vw] border border-white/70 bg-white/55 md:max-w-[45vw] lg:max-w-[26.39vw]"
          style={{ padding: 0 }}
        >
          {/* 패딩을 FormCard.module.css 기본값 대신 직접 제어 */}
          <div className="px-[4.7vw] py-[2.9vw] md:px-[2.8vw] md:py-[1.7vw] lg:px-[1.67vw] lg:py-[1vw]">
          {/* 로그인 타이틀 */}
          <h2
            className="mb-[3.8vw] text-center font-ui text-billboard text-text-main md:mb-[2.2vw] lg:mb-[1.3vw]"
          >
            로그인
          </h2>

          {/* 이메일 / 비밀번호 입력 */}
          <Input
            id="email"
            label="이메일"
            type="email"
            value={email}
            onChange={setEmail}
            onKeyDown={handleLoginKeyDown}
            labelClassName="w-[11vw] md:w-[6.6vw] lg:w-[3.89vw] text-left"
            inputClassName="w-full"
          />
          <Input
            id="password"
            label="비밀번호"
            type="password"
            value={password}
            onChange={setPassword}
            onKeyDown={handleLoginKeyDown}
            labelClassName="w-[11vw] md:w-[6.6vw] lg:w-[3.89vw] whitespace-nowrap text-left"
            inputClassName="w-full"
          />

          {/* 비밀번호 찾기 */}
          <div className="-mt-[0.8vw] mb-[3.9vw] flex justify-end md:-mt-[0.5vw] md:mb-[2.4vw] lg:-mt-[0.28vw] lg:mb-[1.39vw]">
            <button
              type="button"
              onClick={() => navigate('/password-reset')}
              className="font-ui text-[2.4vw] text-text-main underline underline-offset-2 transition hover:brightness-90 md:text-[1.4vw] lg:text-[0.83vw]"
            >
              비밀번호 찾기
            </button>
          </div>

          {/* 아이디 저장 체크박스 */}
          <div className="mb-[4.7vw] flex items-center justify-end text-[2.4vw] text-text-main md:mb-[2.8vw] md:text-[1.4vw] lg:mb-[1.67vw] lg:text-[0.83vw]">
            <label className="flex items-center gap-[2.4vw] md:gap-[1.4vw] lg:gap-[0.83vw]">
              <input
                type="checkbox"
                checked={saveEmail}
                onChange={(event) => setSaveEmail(event.target.checked)}
                className="h-[2.4vw] w-[2.4vw] appearance-none rounded-[0.2vw] border border-window-mid/70 bg-white/70 checked:border-window-center checked:bg-window-center md:h-[1.4vw] md:w-[1.4vw] md:rounded-[0.12vw] lg:h-[0.83vw] lg:w-[0.83vw] lg:rounded-[0.07vw]"
              />
              아이디 저장
            </label>
          </div>

          {/* 로그인 / 회원가입 버튼 */}
          <div className="flex justify-center gap-[2.4vw] md:gap-[1.4vw] lg:gap-[0.83vw]">
            <GoldButton
              onClick={() => navigate('/signup')}
              color="#D9D9D9"
              hoverColor="#cacaca"
              textColor="#4c2d1f"
              className="h-[6.5vw] w-[14.8vw] rounded-[0.6vw] text-[2.4vw] md:h-[3.9vw] md:w-[8.8vw] md:rounded-[0.34vw] md:text-[1.4vw] lg:h-[2.3vw] lg:w-[5.2vw] lg:rounded-[0.2vw] lg:text-[0.85vw]"
            >
              회원가입
            </GoldButton>
            <GoldButton
              onClick={() => void handleLogin()}
              className="h-[6.5vw] w-[14.8vw] rounded-[0.6vw] text-[2.4vw] md:h-[3.9vw] md:w-[8.8vw] md:rounded-[0.34vw] md:text-[1.4vw] lg:h-[2.3vw] lg:w-[5.2vw] lg:rounded-[0.2vw] lg:text-[0.85vw]"
            >
              로그인
            </GoldButton>
          </div>

          {/* 구분선 */}
          <div className="my-[3.9vw] border-t border-white/70 md:my-[2.4vw] lg:my-[1.39vw]" />

          {/* 소셜 로그인 */}
          <div className="flex items-center justify-center gap-[4.7vw] md:gap-[2.8vw] lg:gap-[1.67vw]">
            <button
              type="button"
              aria-label="네이버 로그인"
              className="flex h-[7.9vw] w-[7.9vw] items-center justify-center rounded-full bg-[#25c322] text-[2.8vw] font-bold text-white md:h-[4.7vw] md:w-[4.7vw] md:text-[1.7vw] lg:h-[2.78vw] lg:w-[2.78vw] lg:text-[0.97vw]"
              onClick={() => {
                persistLoginRedirect();
                const state = createNaverState();
                sessionStorage.setItem('naver_oauth_state', state);

                const naverAuthUrl =
                  `https://nid.naver.com/oauth2.0/authorize?client_id=${encodeURIComponent(naverClientId)}` +
                  `&redirect_uri=${encodeURIComponent(naverRedirectUri)}` +
                  '&response_type=code' +
                  `&state=${encodeURIComponent(state)}`;

                window.location.assign(naverAuthUrl);
              }}
            >
              N
            </button>
            <button
              type="button"
              aria-label="카카오 로그인"
              className="flex h-[7.9vw] w-[7.9vw] items-center justify-center rounded-full bg-[#fee500] text-[2.8vw] font-bold text-[#3c1e1e] md:h-[4.7vw] md:w-[4.7vw] md:text-[1.7vw] lg:h-[2.78vw] lg:w-[2.78vw] lg:text-[0.97vw]"
              onClick={() => {
                persistLoginRedirect();
                console.log('Kakao click, URL=', KAKAO_AUTH_URL);
                try {
                  void (window.location.assign(KAKAO_AUTH_URL));
                } catch (e) {
                  console.error('location.assign failed', e);
                }
              }}
            >
              K
            </button>
           <button
  type="button"
  aria-label="구글 로그인"
  className="flex h-[7.9vw] w-[7.9vw] items-center justify-center rounded-full bg-white text-[2.8vw] font-bold text-[#4285f4] md:h-[4.7vw] md:w-[4.7vw] md:text-[1.7vw] lg:h-[2.78vw] lg:w-[2.78vw] lg:text-[0.97vw]"
  onClick={() => {
    persistLoginRedirect();
    const state = createGoogleState();
    sessionStorage.setItem('google_oauth_state', state);

    const googleAuthUrl =
      `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(googleClientId)}` +
      `&redirect_uri=${encodeURIComponent(googleRedirectUri)}` +
      `&response_type=code` +
      `&scope=${encodeURIComponent('openid email profile')}` +
      `&state=${encodeURIComponent(state)}` +
      `&access_type=offline` +
      `&prompt=consent`;

    window.location.assign(googleAuthUrl);
  }}
>
  G
</button>
          </div>

          {/* 에러 메시지 — 항상 공간 확보하여 카드 크기 변동 방지 */}
          <p className={`mt-[3.9vw] text-center font-ui text-[2.8vw] text-text-main md:mt-[2.4vw] md:text-[1.7vw] lg:mt-[1.39vw] lg:text-[0.97vw] ${message ? 'visible' : 'invisible'}`}>
            {message || '\u00A0'}
          </p>

          </div>
        </FormCard>
      </div>
    </CityBackground>
  );
}
