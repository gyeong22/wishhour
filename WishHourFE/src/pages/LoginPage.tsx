import { type KeyboardEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import FormCard from '../components/ui/FormCard';
import GoldButton from '../components/ui/GoldButton';
import Input from '../components/ui/Input';
import { loginApi } from '../features/auth/api';
import { storeAccessToken } from '../lib/axios';

const SAVED_EMAIL_KEY = 'savedLoginEmail';

// ============================================
// 로그인 페이지 디자인 토큰
// ============================================
const TOKENS = {
  card: {
    maxWidth: '26.39vw',
    paddingX: '1.67vw',
    paddingY: '2.22vw',
  },
  title: {
    marginBottom: '2.22vw',
  },
  findPassword: {
    marginTop: '-0.28vw',
    marginBottom: '1.39vw',
  },
  saveEmail: {
    marginBottom: '1.67vw',
    gap: '0.83vw',            // (label 내부 checkbox ↔ 텍스트 간격)
  },
  checkbox: {
    size: '0.83vw',
    borderRadius: '0.07vw',
  },
  buttons: {
    gap: '0.83vw',
    signupWidth: '5.2vw',
    signupHeight: '2.3vw',
    signupRadius: '0.2vw',
    signupFontSize: '0.85vw',
  },
  divider: {
    margin: '1.39vw 0',
  },
  social: {
    gap: '1.67vw',
    size: '2.78vw',
  },
  message: {
    marginTop: '1.39vw',
  },
  font: {
    xs: '0.83vw',
    sm: '0.97vw',
    base: '1.11vw',
    billboard: '2.5vw',
  },
};

// ============================================
// 스타일 객체
// ============================================
const styles = {
  card: {
    maxWidth: TOKENS.card.maxWidth,
    padding: `${TOKENS.card.paddingY} ${TOKENS.card.paddingX}`,
  },
  title: {
    marginBottom: TOKENS.title.marginBottom,
    fontSize: TOKENS.font.billboard,
  },
  findPassword: {
    marginTop: TOKENS.findPassword.marginTop,
    marginBottom: TOKENS.findPassword.marginBottom,
  },
  saveEmailRow: {
    marginBottom: TOKENS.saveEmail.marginBottom,
  },
  saveEmailLabel: {
    gap: TOKENS.saveEmail.gap,
  },
  checkbox: {
    width: TOKENS.checkbox.size,
    height: TOKENS.checkbox.size,
    borderRadius: TOKENS.checkbox.borderRadius,
  },
  buttonsRow: {
    gap: TOKENS.buttons.gap,
  },
  signupButton: {
    width: TOKENS.buttons.signupWidth,
    height: TOKENS.buttons.signupHeight,
    borderRadius: TOKENS.buttons.signupRadius,
    fontSize: TOKENS.buttons.signupFontSize,
  },
  divider: {
    margin: TOKENS.divider.margin,
  },
  socialRow: {
    gap: TOKENS.social.gap,
  },
  socialButton: {
    width: TOKENS.social.size,
    height: TOKENS.social.size,
  },
  findPasswordText: {
    fontSize: TOKENS.font.xs,
  },
  saveEmailText: {
    fontSize: TOKENS.font.xs,
  },
  socialButtonText: {
    fontSize: TOKENS.font.sm,
  },
  message: {
    marginTop: TOKENS.message.marginTop,
    fontSize: TOKENS.font.sm,
  },
} as const;

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(() => window.localStorage.getItem(SAVED_EMAIL_KEY) ?? '');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [saveEmail, setSaveEmail] = useState(() => Boolean(window.localStorage.getItem(SAVED_EMAIL_KEY)));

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
    <CityBackground fixedToViewport contentClassName="flex min-h-screen flex-col pb-[12.22vw]">
      <Header showTitle={false} />
      <SideMenu />
      <button type="button" aria-label="메뉴" className="hidden">
        <span className="block h-1 w-6.75 rounded-full bg-text-accent" />
        <span className="ml-1.25 block h-1 w-6.75 rounded-full bg-text-accent" />
        <span className="block h-1 w-6.75 rounded-full bg-text-accent" />
      </button>

      <div className="relative z-10 mx-auto flex w-full flex-1 flex-col items-center pt-[calc(5vh+6vw)]" style={{ paddingLeft: '1.67vw', paddingRight: '1.67vw' }}>
        <h1
          id="project-title"
          className="fixed left-1/2 top-[2.5vh] z-20 -translate-x-1/2 whitespace-nowrap text-center text-[6vw] font-light tracking-[0.2vw] text-text-white"
        >
          WISH HOUR
        </h1>

        <FormCard
          className="w-full border border-white/70 bg-white/55"
          style={styles.card}
        >
          <h2
            className="text-center font-ui text-text-main"
            style={styles.title}
          >
            로그인
          </h2>

          <Input
            id="email"
            label="이메일"
            type="email"
            value={email}
            onChange={setEmail}
            onKeyDown={handleLoginKeyDown}
            labelClassName="w-[3.89vw] text-left"
            inputClassName="w-[16.67vw]"
          />
          <Input
            id="password"
            label="비밀번호"
            type="password"
            value={password}
            onChange={setPassword}
            onKeyDown={handleLoginKeyDown}
            labelClassName="w-[3.89vw] whitespace-nowrap text-left"
            inputClassName="w-[16.67vw]"
          />

          <div className="flex justify-end" style={styles.findPassword}>
            <button
              type="button"
              onClick={() => navigate('/password-reset')}
              className="font-ui text-text-main underline underline-offset-2 transition hover:brightness-90"
              style={styles.findPasswordText}
            >
              비밀번호 찾기
            </button>
          </div>

          <div className="flex items-center justify-end text-text-main" style={{ ...styles.saveEmailRow, ...styles.saveEmailText }}>
            <label className="flex items-center" style={styles.saveEmailLabel}>
              <input
                type="checkbox"
                checked={saveEmail}
                onChange={(event) => setSaveEmail(event.target.checked)}
                className="appearance-none border border-window-mid/70 bg-white/70 checked:border-window-center checked:bg-window-center"
                style={styles.checkbox}
              />
              아이디 저장
            </label>
          </div>

          <div className="flex justify-center" style={styles.buttonsRow}>
            <GoldButton
              onClick={() => navigate('/signup')}
              color="#D9D9D9"
              hoverColor="#cacaca"
              textColor="#4c2d1f"
              style={{ ...styles.signupButton, fontFamily: 'inherit' }}
            >
              회원가입
            </GoldButton>
            <GoldButton
              onClick={() => void handleLogin()}
              style={{ width: '5.2vw', height: '2.3vw', borderRadius: '0.2vw', fontSize: '0.85vw', fontFamily: 'inherit' }}
            >
              로그인
            </GoldButton>
          </div>

          <div className="border-t border-white/70" style={styles.divider} />

          <div className="flex items-center justify-center" style={styles.socialRow}>
            <button
              type="button"
              aria-label="네이버 로그인"
              className="flex items-center justify-center rounded-full bg-[#25c322] font-bold text-white"
              style={{ ...styles.socialButton, ...styles.socialButtonText }}
            >
              N
            </button>
            <button
              type="button"
              aria-label="카카오 로그인"
              className="flex items-center justify-center rounded-full bg-[#fee500] font-bold text-[#3c1e1e]"
              style={{ ...styles.socialButton, ...styles.socialButtonText }}
            >
              K
            </button>
            <button
              type="button"
              aria-label="구글 로그인"
              className="flex items-center justify-center rounded-full bg-white font-bold text-[#4285f4]"
              style={{ ...styles.socialButton, ...styles.socialButtonText }}
            >
              G
            </button>
          </div>

          {message ? (
            <p className="text-center font-ui text-text-main" style={styles.message}>
              {message}
            </p>
          ) : null}
        </FormCard>
      </div>
    </CityBackground>
  );
}
