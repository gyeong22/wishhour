import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_LOWERCASE_REGEX = /[a-z]/;
const PASSWORD_NUMBER_REGEX = /\d/;
const DUPLICATE_EMAIL_MESSAGE = '이미 사용 중인 이메일입니다.';
const AVAILABLE_EMAIL_MESSAGE = '사용 가능한 이메일입니다.';
const EMAIL_CODE_SENT_MESSAGE = '인증 메일을 발송했습니다.';
const INVALID_EMAIL_CODE_MESSAGE = '인증코드가 올바르지 않습니다.';

const INVALID_EMAIL_MESSAGE = '올바른 이메일 형식으로 입력해주세요.';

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
  // ============================================
  // 통합 메시지 — 우선순위별로 하나만 표시
  // ============================================
  const displayMessage = (() => {
    if (message === INVALID_EMAIL_CODE_MESSAGE) return { text: INVALID_EMAIL_CODE_MESSAGE, color: 'text-[#b14a2f]' };
    if (nickname && !isNicknameLengthValid) return { text: '닉네임은 8자 이하로 입력해주세요.', color: 'text-[#b14a2f]' };
    if (password && !isPasswordRuleValid) return { text: '비밀번호는 소문자와 숫자를 포함해 8자 이상이어야 합니다.', color: 'text-[#b14a2f]' };
    if (isPasswordMismatched) return { text: '비밀번호가 일치하지 않습니다.', color: 'text-[#b14a2f]' };
    if (isPasswordMatched) return { text: '비밀번호가 일치합니다.', color: 'text-[#4b47ff]' };
    if (isEmailChecked && !isEmailAvailable) return { text: DUPLICATE_EMAIL_MESSAGE, color: 'text-[#b14a2f]' };
    if (message !== '' && message !== DUPLICATE_EMAIL_MESSAGE && message !== AVAILABLE_EMAIL_MESSAGE && message !== INVALID_EMAIL_CODE_MESSAGE) {
      return { text: message, color: 'text-text-main' };
    }
    if (isEmailChecked && isEmailAvailable) return { text: AVAILABLE_EMAIL_MESSAGE, color: 'text-[#4b47ff]' };
    return null;
  })();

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

  const isEmailFormatValid = (value: string) => EMAIL_REGEX.test(value.trim());

  const handleCheckEmail = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setMessage('이메일을 입력해주세요.');
      return;
    }

    if (!isEmailFormatValid(trimmedEmail)) {
      setMessage(INVALID_EMAIL_MESSAGE);
      return;
    }

    try {
      const result = await checkEmailApi(trimmedEmail);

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
    const trimmedEmail = email.trim();
    if (!isEmailChecked) {
      setMessage('이메일 중복 확인을 먼저 진행해주세요.');
      return;
    }

    if (!isEmailAvailable) {
      setMessage(DUPLICATE_EMAIL_MESSAGE);
      return;
    }

    if (!trimmedEmail) {
      setMessage('이메일을 입력해주세요.');
      return;
    }

    if (!isEmailFormatValid(trimmedEmail)) {
      setMessage(INVALID_EMAIL_MESSAGE);
      return;
    }

    try {
      setIsSendingEmailCode(true);
      const result = await sendEmailCodeApi({ email: trimmedEmail });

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
        email: email.trim(),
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
        email: email.trim(),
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

  // 폼 행 내부 총 너비: label(6.3vw) + gap(0.69vw) + input(16.67vw) = 23.66vw
  // → 태블릿: 10.7 + 1.2 + 28.3 = 40.2vw, 모바일: 17.9 + 2 + 47.3 = 67.2vw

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
        {/* 회원가입 카드                                  */}
        {/* 비율 기준: LoginPage와 동일 — 데스크톱 26.39vw → 태블릿 ×1.7 → 모바일 ×2.84 */}
        {/* ============================================ */}
        <FormCard
          className="w-full max-w-[77vw] border border-white/70 bg-white/55 md:max-w-[46vw] lg:max-w-[27vw]"
          style={{ padding: 0 }}
        >
          <div className="px-[4.7vw] py-[6.3vw] md:px-[2.8vw] md:py-[3.8vw] lg:px-[1.67vw] lg:py-[2.22vw]">

          {/* 회원가입 타이틀 */}
          <h2 className="mb-[6.3vw] text-center font-ui text-[7.1vw] text-text-main md:mb-[3.8vw] md:text-[4.3vw] lg:mb-[2.22vw] lg:text-[2.5vw]">
            회원가입
          </h2>

          {/* ============================================ */}
          {/* 이메일 입력 */}
          {/* ============================================ */}
          <div className="mx-auto mb-[3.2vw] flex w-fit items-center gap-[2vw] md:mb-[1.9vw] md:gap-[1.2vw] lg:mb-[1.11vw] lg:gap-[0.69vw]">
            <label htmlFor="email" className="w-[17.9vw] whitespace-nowrap font-ui text-[2.8vw] font-semibold text-text-main md:w-[10.7vw] md:text-[1.65vw] lg:w-[6.3vw] lg:text-[0.97vw]">
              이메일
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                resetEmailVerificationState();
              }}
              disabled={isEmailVerified}
              className="h-[7.9vw] w-[47.3vw] rounded-[0.8vw] border-[0.4vw] border-solid border-white/80 bg-white/45 px-[2.4vw] font-ui text-[3.2vw] text-text-main outline-none placeholder:text-text-main/45 focus:border-text-accent md:h-[4.7vw] md:w-[28.3vw] md:rounded-[0.48vw] md:border-[0.24vw] md:px-[1.4vw] md:text-[1.9vw] lg:h-[2.78vw] lg:w-[16.67vw] lg:rounded-[0.28vw] lg:border-[0.14vw] lg:px-[0.83vw] lg:text-[1.11vw]"
            />
          </div>

          {/* 이메일 액션 버튼 (중복확인 / 인증발송) */}
          <div className="mx-auto -mt-[1.4vw] mb-[3.2vw] flex w-[67.2vw] justify-end gap-[1.1vw] md:-mt-[0.83vw] md:mb-[1.9vw] md:w-[40.2vw] md:gap-[0.7vw] lg:-mt-[0.49vw] lg:mb-[1.11vw] lg:w-[23.66vw] lg:gap-[0.4vw]">
            <button
              type="button"
              onClick={handleCheckEmail}
              disabled={isEmailVerified}
              className="h-[5.6vw] cursor-pointer rounded-[0.8vw] border-none bg-[#5b4f83] px-[2.4vw] font-ui text-[2.4vw] leading-none text-white disabled:cursor-default disabled:opacity-60 md:h-[3.4vw] md:rounded-[0.48vw] md:px-[1.4vw] md:text-[1.4vw] lg:h-[1.98vw] lg:rounded-[0.28vw] lg:px-[0.83vw] lg:text-[0.83vw]"
            >
              중복확인
            </button>
            <button
              type="button"
              onClick={handleSendEmailCode}
              disabled={isEmailVerified || isSendingEmailCode || isCodeSent}
              className="h-[5.6vw] cursor-pointer rounded-[0.8vw] border-none bg-[#5b4f83] px-[2.4vw] font-ui text-[2.4vw] leading-none text-white disabled:cursor-default disabled:opacity-60 md:h-[3.4vw] md:rounded-[0.48vw] md:px-[1.4vw] md:text-[1.4vw] lg:h-[1.98vw] lg:rounded-[0.28vw] lg:px-[0.83vw] lg:text-[0.83vw]"
            >
              {isSendingEmailCode ? '발송 중' : isCodeSent ? '발송완료' : '인증발송'}
            </button>
          </div>

          {/* ============================================ */}
          {/* 인증코드 입력 */}
          {/* ============================================ */}
          <div className="mx-auto mb-[3.2vw] flex w-fit items-center gap-[2vw] md:mb-[1.9vw] md:gap-[1.2vw] lg:mb-[1.11vw] lg:gap-[0.69vw]">
            <label htmlFor="emailCode" className="w-[17.9vw] whitespace-nowrap font-ui text-[2.8vw] font-semibold text-text-main md:w-[10.7vw] md:text-[1.65vw] lg:w-[6.3vw] lg:text-[0.97vw]">
              인증코드
            </label>
            <div className="flex h-[7.9vw] w-[47.3vw] items-center rounded-[0.8vw] border-[0.4vw] border-solid border-white/80 bg-white/45 md:h-[4.7vw] md:w-[28.3vw] md:rounded-[0.48vw] md:border-[0.24vw] lg:h-[2.78vw] lg:w-[16.67vw] lg:rounded-[0.28vw] lg:border-[0.14vw]">
              <input
                id="emailCode"
                type="text"
                value={emailCode}
                onChange={(event) => setEmailCode(event.target.value)}
                disabled={!isCodeSent || isEmailVerified}
                className="min-w-0 flex-1 border-none bg-transparent px-[2.4vw] font-ui text-[3.2vw] text-text-main outline-none placeholder:text-text-main/45 md:px-[1.4vw] md:text-[1.9vw] lg:px-[0.83vw] lg:text-[1.11vw]"
              />
              <button
                type="button"
                onClick={handleVerifyEmailCode}
                disabled={!isCodeSent || isEmailVerified}
                className={`mx-[0.8vw] h-[5.7vw] w-[8.5vw] shrink-0 cursor-pointer rounded-[0.57vw] border-none font-ui text-[2.4vw] leading-none disabled:cursor-default disabled:opacity-60 md:mx-[0.48vw] md:h-[3.4vw] md:w-[5.1vw] md:rounded-[0.34vw] md:text-[1.4vw] lg:mx-[0.28vw] lg:h-[2vw] lg:w-[3vw] lg:rounded-[0.2vw] lg:text-[0.83vw] ${isEmailVerified ? 'bg-text-accent text-text-main' : 'bg-[#5b4f83] text-white'}`}
              >
                {isEmailVerified ? '완료' : '확인'}
              </button>
            </div>
          </div>

          {/* 인증 상태 (타이머 / 재전송 / 완료) */}
          {(isEmailVerified || (isCodeSent && remainingSeconds !== null)) && (
            <div className="mx-auto -mt-[1.4vw] mb-[3.2vw] flex w-[67.2vw] items-center justify-end gap-[2vw] md:-mt-[0.83vw] md:mb-[1.9vw] md:w-[40.2vw] md:gap-[1.2vw] lg:-mt-[0.49vw] lg:mb-[1.11vw] lg:w-[23.66vw] lg:gap-[0.69vw]">
              {isEmailVerified ? (
                <p className="font-ui text-[2.4vw] text-[#4b47ff] md:text-[1.4vw] lg:text-[0.83vw]">
                  이메일 인증이 완료되었습니다.
                </p>
              ) : (
                <>
                  <span className="font-ui text-[2.8vw] text-[#4b47ff] md:text-[1.65vw] lg:text-[0.97vw]">
                    {remainingSeconds !== null && remainingSeconds > 0 ? formatRemainingTime(remainingSeconds) : '만료됨'}
                  </span>
                  <button
                    type="button"
                    onClick={handleSendEmailCode}
                    className="cursor-pointer border-none bg-transparent p-0 font-ui text-[2.8vw] text-text-main md:text-[1.65vw] lg:text-[0.97vw]"
                  >
                    재전송
                  </button>
                </>
              )}
            </div>
          )}

          {/* ============================================ */}
          {/* 닉네임 입력 */}
          {/* ============================================ */}
          <div className="mx-auto mb-[3.2vw] flex w-fit items-center gap-[2vw] md:mb-[1.9vw] md:gap-[1.2vw] lg:mb-[1.11vw] lg:gap-[0.69vw]">
            <label htmlFor="nickname" className="w-[17.9vw] whitespace-nowrap font-ui text-[2.8vw] font-semibold text-text-main md:w-[10.7vw] md:text-[1.65vw] lg:w-[6.3vw] lg:text-[0.97vw]">
              닉네임
            </label>
            <input
              id="nickname"
              type="text"
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              className="h-[7.9vw] w-[47.3vw] rounded-[0.8vw] border-[0.4vw] border-solid border-white/80 bg-white/45 px-[2.4vw] font-ui text-[3.2vw] text-text-main outline-none placeholder:text-text-main/45 focus:border-text-accent md:h-[4.7vw] md:w-[28.3vw] md:rounded-[0.48vw] md:border-[0.24vw] md:px-[1.4vw] md:text-[1.9vw] lg:h-[2.78vw] lg:w-[16.67vw] lg:rounded-[0.28vw] lg:border-[0.14vw] lg:px-[0.83vw] lg:text-[1.11vw]"
            />
          </div>

          {/* ============================================ */}
          {/* 비밀번호 입력 */}
          {/* ============================================ */}
          <div className="mx-auto mb-[3.2vw] flex w-fit items-center gap-[2vw] md:mb-[1.9vw] md:gap-[1.2vw] lg:mb-[1.11vw] lg:gap-[0.69vw]">
            <label htmlFor="password" className="w-[17.9vw] whitespace-nowrap font-ui text-[2.8vw] font-semibold text-text-main md:w-[10.7vw] md:text-[1.65vw] lg:w-[6.3vw] lg:text-[0.97vw]">
              비밀번호
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-[7.9vw] w-[47.3vw] rounded-[0.8vw] border-[0.4vw] border-solid border-white/80 bg-white/45 px-[2.4vw] font-ui text-[3.2vw] text-text-main outline-none placeholder:text-text-main/45 focus:border-text-accent md:h-[4.7vw] md:w-[28.3vw] md:rounded-[0.48vw] md:border-[0.24vw] md:px-[1.4vw] md:text-[1.9vw] lg:h-[2.78vw] lg:w-[16.67vw] lg:rounded-[0.28vw] lg:border-[0.14vw] lg:px-[0.83vw] lg:text-[1.11vw]"
            />
          </div>

          {/* ============================================ */}
          {/* 비밀번호 확인 */}
          {/* ============================================ */}
          <div className="mx-auto flex w-fit items-center gap-[2vw] md:gap-[1.2vw] lg:gap-[0.69vw]">
            <label htmlFor="passwordConfirm" className="w-[17.9vw] whitespace-nowrap font-ui text-[2.8vw] font-semibold text-text-main md:w-[10.7vw] md:text-[1.65vw] lg:w-[6.3vw] lg:text-[0.97vw]">
              비밀번호 확인
            </label>
            <input
              id="passwordConfirm"
              type="password"
              value={passwordConfirm}
              onChange={(event) => setPasswordConfirm(event.target.value)}
              className="h-[7.9vw] w-[47.3vw] rounded-[0.8vw] border-[0.4vw] border-solid border-white/80 bg-white/45 px-[2.4vw] font-ui text-[3.2vw] text-text-main outline-none placeholder:text-text-main/45 focus:border-text-accent md:h-[4.7vw] md:w-[28.3vw] md:rounded-[0.48vw] md:border-[0.24vw] md:px-[1.4vw] md:text-[1.9vw] lg:h-[2.78vw] lg:w-[16.67vw] lg:rounded-[0.28vw] lg:border-[0.14vw] lg:px-[0.83vw] lg:text-[1.11vw]"
            />
          </div>

          {/* 통합 메시지 — 항상 공간 확보하여 카드 크기 변동 방지 */}
          <p className={`mt-[3.2vw] text-center font-ui text-[2.8vw] md:mt-[1.9vw] md:text-[1.65vw] lg:mt-[1.11vw] lg:text-[0.97vw] ${displayMessage ? `visible ${displayMessage.color}` : 'invisible'}`}>
            {displayMessage?.text || '\u00A0'}
          </p>

          {/* ============================================ */}
          {/* 회원가입 버튼 */}
          {/* ============================================ */}
          <div className="mt-[3.2vw] mb-[3.2vw] flex justify-center md:mt-[1.9vw] md:mb-[1.9vw] lg:mt-[1.11vw] lg:mb-[1.11vw]">
            <button
              type="button"
              onClick={handleSignup}
              className="h-[6.5vw] w-[14.8vw] cursor-pointer rounded-[0.57vw] border-none bg-text-accent font-ui text-[2.4vw] text-text-main transition-[filter] duration-200 hover:brightness-95 md:h-[3.9vw] md:w-[8.8vw] md:rounded-[0.34vw] md:text-[1.4vw] lg:h-[2.3vw] lg:w-[5.2vw] lg:rounded-[0.2vw] lg:text-[0.85vw]"
            >
              회원가입
            </button>
          </div>

          </div>
        </FormCard>
      </div>
    </CityBackground>
  );
}
