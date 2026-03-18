import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './SignupPage.css';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import FormCard from '../components/ui/FormCard';
import {
  checkEmailApi,
  sendEmailCodeApi,
  signupApi,
  verifyEmailCodeApi,
} from '../features/auth/api';
import type { ApiResponse } from '../features/auth/types';

const EMAIL_CODE_DURATION = 5 * 60;
const MAX_NICKNAME_LENGTH = 8;
const MIN_PASSWORD_LENGTH = 8;
const PASSWORD_LOWERCASE_REGEX = /[a-z]/;
const PASSWORD_NUMBER_REGEX = /\d/;
const DUPLICATE_EMAIL_MESSAGE = '이미 사용 중인 이메일입니다.';
const AVAILABLE_EMAIL_MESSAGE = '사용 가능한 이메일입니다.';
const EMAIL_CODE_SENT_MESSAGE = '인증 메일을 발송했습니다.';
const INVALID_EMAIL_CODE_MESSAGE = '인증코드가 올바르지 않습니다.';

export default function SignupPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [emailCode, setEmailCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');

  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isSendingEmailCode, setIsSendingEmailCode] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isEmailChecked, setIsEmailChecked] = useState(false);
  const [isEmailAvailable, setIsEmailAvailable] = useState(false);
  const [message, setMessage] = useState('');
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  const isPasswordMatched =
    password !== '' &&
    passwordConfirm !== '' &&
    password === passwordConfirm;

  const isPasswordMismatched =
    password !== '' &&
    passwordConfirm !== '' &&
    password !== passwordConfirm;

  const isNicknameLengthValid = nickname.length <= MAX_NICKNAME_LENGTH;
  const isPasswordLengthValid = password.length >= MIN_PASSWORD_LENGTH;
  const hasPasswordLowercase = PASSWORD_LOWERCASE_REGEX.test(password);
  const hasPasswordNumber = PASSWORD_NUMBER_REGEX.test(password);
  const isPasswordRuleValid =
    isPasswordLengthValid &&
    hasPasswordLowercase &&
    hasPasswordNumber;
  const shouldShowInvalidEmailCodeMessage = message === INVALID_EMAIL_CODE_MESSAGE;
  const shouldShowGeneralMessage =
    message !== '' &&
    message !== DUPLICATE_EMAIL_MESSAGE &&
    message !== AVAILABLE_EMAIL_MESSAGE &&
    message !== INVALID_EMAIL_CODE_MESSAGE;

  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev === null || prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [remainingSeconds]);

  const formatRemainingTime = (seconds: number) => {
    const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
    const secs = String(seconds % 60).padStart(2, '0');
    return `${minutes}:${secs}`;
  };

  const extractErrorMessage = (error: unknown, fallbackMessage: string) => {
    if (axios.isAxiosError<ApiResponse<null>>(error)) {
      console.error('API error response:', {
        status: error.response?.status,
        data: error.response?.data,
      });

      return error.response?.data?.message ?? fallbackMessage;
    }

    return fallbackMessage;
  };

  const resetEmailVerificationState = () => {
    setIsEmailChecked(false);
    setIsEmailAvailable(false);
    setIsCodeSent(false);
    setIsSendingEmailCode(false);
    setIsEmailVerified(false);
    setEmailCode('');
    setRemainingSeconds(null);
    setMessage('');
  };

  const handleCheckEmail = async () => {
    if (!email) {
      setMessage('이메일을 입력해주세요.');
      return;
    }

    try {
      const result = await checkEmailApi(email);

      if (result.success && result.data) {
        const isAvailable =
          result.data.available ??
          (result.data.has_email !== undefined ? !result.data.has_email : false);

        setIsEmailChecked(true);
        setIsEmailAvailable(isAvailable);
        setMessage(isAvailable ? AVAILABLE_EMAIL_MESSAGE : DUPLICATE_EMAIL_MESSAGE);
        return;
      }

      setMessage(result.message ?? '이메일 중복 확인에 실패했습니다.');
    } catch (error) {
      console.error('이메일 중복 확인 실패:', error);
      setMessage(extractErrorMessage(error, '이메일 중복 확인 중 오류가 발생했습니다.'));
    }
  };

  const handleSendEmailCode = async () => {
    if (!isEmailChecked) {
      setMessage('이메일 중복 확인을 먼저 진행해주세요.');
      return;
    }

    if (!isEmailAvailable) {
      setMessage(DUPLICATE_EMAIL_MESSAGE);
      return;
    }

    if (!email) {
      setMessage('이메일을 입력해주세요.');
      return;
    }

    try {
      setIsSendingEmailCode(true);
      const result = await sendEmailCodeApi({ email });

      if (result.success) {
        setIsCodeSent(true);
        setIsEmailVerified(false);
        setRemainingSeconds(EMAIL_CODE_DURATION);
        setMessage(EMAIL_CODE_SENT_MESSAGE);
        return;
      }

      setMessage(result.message ?? '인증 메일 발송에 실패했습니다.');
    } catch (error) {
      console.error('인증 메일 발송 실패:', error);
      setMessage(extractErrorMessage(error, '인증 메일 발송 중 오류가 발생했습니다.'));
    } finally {
      setIsSendingEmailCode(false);
    }
  };

  const handleVerifyEmailCode = async () => {
    if (!emailCode) {
      setMessage('인증코드를 입력해주세요.');
      return;
    }

    try {
      const result = await verifyEmailCodeApi({
        email,
        code: emailCode,
      });

      if (result.success) {
        setIsEmailVerified(true);
        setRemainingSeconds(null);
        setMessage('');
        return;
      }

      setMessage(result.message ?? INVALID_EMAIL_CODE_MESSAGE);
    } catch (error) {
      console.error('인증코드 확인 실패:', error);
      setMessage(extractErrorMessage(error, INVALID_EMAIL_CODE_MESSAGE));
    }
  };

  const handleSignup = async () => {
    if (!email || !nickname || !password || !passwordConfirm) {
      setMessage('모든 항목을 입력해주세요.');
      return;
    }

    if (!isNicknameLengthValid) {
      setMessage('닉네임은 8자 이하로 입력해주세요.');
      return;
    }

    if (!isPasswordRuleValid) {
      setMessage('비밀번호는 소문자와 숫자를 포함해 8자 이상이어야 합니다.');
      return;
    }

    if (!isEmailChecked || !isEmailAvailable) {
      setMessage('사용 가능한 이메일인지 먼저 확인해주세요.');
      return;
    }

    if (!isEmailVerified) {
      setMessage('이메일 인증을 완료해주세요.');
      return;
    }

    if (password !== passwordConfirm) {
      setMessage('비밀번호가 일치하지 않습니다.');
      return;
    }

    try {
      const result = await signupApi({
        email,
        password,
        nickname,
      });

      if (result.success) {
        navigate('/login');
        return;
      }

      setMessage(result.message ?? '회원가입에 실패했습니다.');
    } catch (error) {
      console.error('회원가입 실패:', error);
      setMessage(extractErrorMessage(error, '회원가입 중 오류가 발생했습니다.'));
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

        <FormCard className="signup-card">
          <h2 className="signup-title">회원가입</h2>

          <div className="signup-form-row">
            <label htmlFor="email">이메일</label>
            <div className="embedded-input-group">
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  resetEmailVerificationState();
                }}
                disabled={isEmailVerified}
              />
              <div className="embedded-actions">
                <button type="button" onClick={handleCheckEmail} disabled={isEmailVerified}>
                  중복
                  <br />
                  확인
                </button>
                <button
                  type="button"
                  onClick={handleSendEmailCode}
                  disabled={isEmailVerified || isSendingEmailCode || isCodeSent}
                >
                  {isSendingEmailCode ? (
                    <>
                      발송
                      <br />
                      중
                    </>
                  ) : isCodeSent ? (
                    <>
                      발송
                      <br />
                      완료
                    </>
                  ) : (
                    <>
                      인증
                      <br />
                      발송
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {isEmailChecked && isEmailAvailable && (
            <p className="password-message success">{AVAILABLE_EMAIL_MESSAGE}</p>
          )}

          {isEmailChecked && !isEmailAvailable && (
            <p className="password-message error">{DUPLICATE_EMAIL_MESSAGE}</p>
          )}

          <div className="signup-form-row">
            <label htmlFor="emailCode">인증코드</label>
            <div className="embedded-input-group code">
              <input
                id="emailCode"
                type="text"
                value={emailCode}
                onChange={(event) => setEmailCode(event.target.value)}
                disabled={!isCodeSent || isEmailVerified}
              />
              <div className="embedded-actions">
                <button
                  type="button"
                  onClick={handleVerifyEmailCode}
                  disabled={!isCodeSent || isEmailVerified}
                  className={isEmailVerified ? 'is-complete' : ''}
                >
                  {isEmailVerified ? '완료' : '확인'}
                </button>
              </div>
            </div>
          </div>

          {shouldShowInvalidEmailCodeMessage && (
            <p className="password-message error">인증코드가 올바르지 않습니다.</p>
          )}

          <div className="verification-status-row">
            {isEmailVerified ? (
              <p className="password-message verification-message success">
                이메일 인증이 완료되었습니다.
              </p>
            ) : isCodeSent && remainingSeconds !== null ? (
              <>
                <span className="verification-timer">
                  {remainingSeconds > 0 ? formatRemainingTime(remainingSeconds) : '만료됨'}
                </span>
                <button type="button" className="resend-button" onClick={handleSendEmailCode}>
                  재전송
                </button>
              </>
            ) : (
              <span className="verification-placeholder" />
            )}
          </div>

          <div className="signup-form-row">
            <label htmlFor="nickname">닉네임</label>
            <input
              id="nickname"
              type="text"
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
            />
          </div>

          {nickname && !isNicknameLengthValid && (
            <p className="password-message error">닉네임은 8자 이하로 입력해주세요.</p>
          )}

          <div className="signup-form-row">
            <label htmlFor="password">비밀번호</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          {password && !isPasswordRuleValid && (
            <p className="password-message error">
              비밀번호는 소문자와 숫자를 포함해 8자 이상이어야 합니다.
            </p>
          )}

          <div className="signup-form-row">
            <label htmlFor="passwordConfirm">비밀번호 확인</label>
            <input
              id="passwordConfirm"
              type="password"
              value={passwordConfirm}
              onChange={(event) => setPasswordConfirm(event.target.value)}
            />
          </div>

          {isPasswordMatched && (
            <p className="password-message success">비밀번호가 일치합니다.</p>
          )}

          {isPasswordMismatched && (
            <p className="password-message error">비밀번호가 일치하지 않습니다.</p>
          )}

          {shouldShowGeneralMessage && <p className="password-message">{message}</p>}

          <div className="signup-button-group">
            <button type="button" className="sub-button" onClick={() => navigate('/login')}>
              로그인
            </button>
            <button type="button" className="main-button" onClick={handleSignup}>
              회원가입
            </button>
          </div>
        </FormCard>
      </div>
    </CityBackground>
  );
}
