import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import FormCard from '../components/ui/FormCard';
import Input from '../components/ui/Input';
import {
  resetPasswordApi,
  sendPasswordResetEmailVerificationApi,
  verifyPasswordResetEmailCodeApi,
} from '../features/auth/api';
import type { ApiResponse } from '../features/auth/types';
import './PasswordResetPage.css';

const EMAIL_GUIDE_MESSAGE = '인증번호 전송 중 오류가 발생했습니다.';
const MIN_PASSWORD_LENGTH = 8;
const PASSWORD_LOWERCASE_REGEX = /[a-z]/;
const PASSWORD_NUMBER_REGEX = /\d/;

export default function PasswordResetPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [nextPasswordConfirm, setNextPasswordConfirm] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [codeMessage, setCodeMessage] = useState('');
  const [message, setMessage] = useState('');
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isCodeVerified, setIsCodeVerified] = useState(false);

  const isPasswordLengthValid = nextPassword.length >= MIN_PASSWORD_LENGTH;
  const hasPasswordLowercase = PASSWORD_LOWERCASE_REGEX.test(nextPassword);
  const hasPasswordNumber = PASSWORD_NUMBER_REGEX.test(nextPassword);
  const isPasswordRuleValid =
    isPasswordLengthValid &&
    hasPasswordLowercase &&
    hasPasswordNumber;
  const isPasswordMatched =
    nextPassword !== '' &&
    nextPasswordConfirm !== '' &&
    nextPassword === nextPasswordConfirm;
  const isPasswordMismatched =
    nextPassword !== '' &&
    nextPasswordConfirm !== '' &&
    nextPassword !== nextPasswordConfirm;
  const shouldShowEmailGuideMessage = emailMessage !== '';
  const shouldShowCodeGuideMessage = codeMessage !== '';
  const shouldShowGeneralMessage = message !== '';
  const isResetButtonDisabled = isResettingPassword;

  const extractErrorMessage = (error: unknown, fallbackMessage: string) => {
    if (axios.isAxiosError<ApiResponse<null>>(error)) {
      const responseMessage = error.response?.data?.message;

      if (responseMessage === 'Invalid email format') {
        return '올바른 이메일 형식으로 입력해주세요.';
      }

      if (responseMessage === '기존 비밀번호와 동일한 비밀번호로 변경할 수 없습니다.') {
        return '기존 비밀번호와 다르게 입력해주세요.';
      }

      return responseMessage ?? fallbackMessage;
    }

    return fallbackMessage;
  };

  const handleSendVerification = async () => {
    if (!email.trim()) {
      setEmailMessage('이메일을 입력해주세요.');
      return;
    }

    setIsSendingCode(true);
    setIsCodeVerified(false);
    setEmailMessage('');
    setCodeMessage('');
    setMessage('');

    try {
      const result = await sendPasswordResetEmailVerificationApi({ email: email.trim() });

      if (!result.success) {
        setEmailMessage(result.message ?? '인증번호 전송에 실패했습니다.');
        return;
      }

      setEmailMessage(result.message ?? '인증번호를 전송했습니다.');
    } catch (error) {
      setEmailMessage(extractErrorMessage(error, EMAIL_GUIDE_MESSAGE));
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!email.trim()) {
      setCodeMessage('이메일을 먼저 입력해주세요.');
      return;
    }

    if (!verificationCode.trim()) {
      setCodeMessage('인증번호를 입력해주세요.');
      return;
    }

    setIsVerifyingCode(true);
    setIsCodeVerified(false);
    setCodeMessage('');
    setMessage('');

    try {
      const result = await verifyPasswordResetEmailCodeApi({
        email: email.trim(),
        code: verificationCode.trim(),
      });

      if (!result.success) {
        setCodeMessage(result.message ?? '인증번호 확인에 실패했습니다.');
        return;
      }

      setIsCodeVerified(true);
      setCodeMessage(result.message ?? '인증번호 확인이 완료되었습니다.');
    } catch (error) {
      setCodeMessage(extractErrorMessage(error, '인증번호 확인 중 오류가 발생했습니다.'));
    } finally {
      setIsVerifyingCode(false);
    }
  };

  const handleResetPassword = async () => {
    if (!isCodeVerified) {
      setMessage('인증번호 확인을 먼저 완료해주세요.');
      return;
    }

    if (!email.trim()) {
      setMessage('이메일을 입력해주세요.');
      return;
    }

    if (!isPasswordRuleValid) {
      setMessage('비밀번호 규칙에 맞게 입력해주세요.');
      return;
    }

    if (!isPasswordMatched) {
      setMessage('비밀번호가 일치하지 않습니다.');
      return;
    }

    setIsResettingPassword(true);
    setMessage('');

    try {
      const result = await resetPasswordApi({
        email: email.trim(),
        newPassword: nextPassword,
      });

      if (!result.success) {
        setMessage(result.message ?? '비밀번호 변경에 실패했습니다.');
        return;
      }

      navigate('/login');
    } catch (error) {
      setMessage(extractErrorMessage(error, '비밀번호 변경 중 오류가 발생했습니다.'));
    } finally {
      setIsResettingPassword(false);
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
        <button
          type="button"
          id="project-title"
          onClick={() => navigate('/')}
          className="fixed left-1/2 top-[2.5vh] z-20 -translate-x-1/2 cursor-pointer border-none bg-transparent p-0 whitespace-nowrap text-center text-[12vw] font-[300] tracking-[0.2vw] text-text-white md:text-[8vw] lg:text-[6vw]"
        >
          WISH HOUR
        </button>

        <FormCard className="password-reset-card">
          <h2 className="password-reset-title">비밀번호 찾기</h2>

          <div className="password-reset-form-row">
            <label htmlFor="password-reset-email">이메일</label>
            <div className="password-reset-embedded-input-group">
              <input
                id="password-reset-email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailMessage('');
                  setCodeMessage('');
                  setMessage('');
                  setIsCodeVerified(false);
                }}
                disabled={isSendingCode}
              />
              <div className="password-reset-embedded-actions">
                <button type="button" onClick={handleSendVerification} disabled={isSendingCode}>
                  {isSendingCode ? (
                    <>
                      <span>전송</span>
                      <span>중</span>
                    </>
                  ) : (
                    <>
                      <span>인증</span>
                      <span>전송</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {shouldShowEmailGuideMessage ? (
            <p className="password-reset-inline-message">{emailMessage}</p>
          ) : null}

          <div className="password-reset-form-row">
            <label htmlFor="password-reset-code">인증번호</label>
            <div className="password-reset-embedded-input-group">
              <input
                id="password-reset-code"
                type="text"
                value={verificationCode}
                onChange={(event) => {
                  setVerificationCode(event.target.value);
                  setCodeMessage('');
                  setMessage('');
                  setIsCodeVerified(false);
                }}
              />
              <div className="password-reset-embedded-actions">
                <button type="button" onClick={handleVerifyCode} disabled={isVerifyingCode}>
                  {isVerifyingCode ? '확인중' : '확인'}
                </button>
              </div>
            </div>
          </div>

          {shouldShowCodeGuideMessage ? (
            <p className="password-reset-inline-message">{codeMessage}</p>
          ) : null}

          <Input
            id="password-reset-next-password"
            label="새 비밀번호"
            type="password"
            value={nextPassword}
            onChange={(value) => {
              setNextPassword(value);
              setMessage('');
            }}
            className="password-reset-input-row"
            labelClassName="password-reset-input-label"
            inputClassName="password-reset-input-field"
          />

          {nextPassword && !isPasswordRuleValid ? (
            <p className="password-reset-message error">
              비밀번호는 영문 소문자와 숫자를 포함해 8자 이상이어야 합니다.
            </p>
          ) : null}

          <div className="password-reset-form-row">
            <label htmlFor="password-reset-next-password-confirm">비밀번호 확인</label>
            <div className="password-reset-embedded-input-group">
              <input
                id="password-reset-next-password-confirm"
                type="password"
                value={nextPasswordConfirm}
                onChange={(event) => {
                  setNextPasswordConfirm(event.target.value);
                  setMessage('');
                }}
              />
            </div>
          </div>

          {isPasswordMatched ? (
            <p className="password-reset-message success">비밀번호가 일치합니다.</p>
          ) : null}

          {isPasswordMismatched ? (
            <p className="password-reset-message error">비밀번호가 일치하지 않습니다.</p>
          ) : null}

          {shouldShowGeneralMessage ? <p className="password-reset-message">{message}</p> : null}

          <div className="password-reset-button-group">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="password-reset-sub-button"
            >
              로그인
            </button>
            <button
              type="button"
              onClick={handleResetPassword}
              className="password-reset-main-button"
              disabled={isResetButtonDisabled}
            >
              {isResettingPassword ? '변경중...' : '비밀번호 변경'}
            </button>
          </div>
        </FormCard>
      </div>
    </CityBackground>
  );
}
