import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import FormCard from '../components/ui/FormCard';
import Input from '../components/ui/Input';
import {
  sendPasswordResetEmailVerificationApi,
  verifyEmailCodeApi,
} from '../features/auth/api';
import type { ApiResponse } from '../features/auth/types';
import './PasswordResetPage.css';

const EMAIL_GUIDE_MESSAGE = '이메일 인증코드 발송 중 오류가 발생했습니다.';

export default function PasswordResetPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [nextPasswordConfirm, setNextPasswordConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);

  const shouldShowEmailGuideMessage = message === EMAIL_GUIDE_MESSAGE;
  const shouldShowGeneralMessage = message !== '' && message !== EMAIL_GUIDE_MESSAGE;

  const extractErrorMessage = (error: unknown, fallbackMessage: string) => {
    if (axios.isAxiosError<ApiResponse<null>>(error)) {
      return error.response?.data?.message ?? fallbackMessage;
    }

    return fallbackMessage;
  };

  const handleSendVerification = async () => {
    if (!email.trim()) {
      setMessage('이메일을 입력해주세요.');
      return;
    }

    setIsSendingCode(true);
    setMessage('');

    try {
      const result = await sendPasswordResetEmailVerificationApi({ email: email.trim() });

      if (!result.success) {
        setMessage(result.message ?? '인증번호 발송에 실패했습니다.');
        return;
      }

      setMessage(result.message ?? '인증번호를 발송했습니다.');
    } catch (error) {
      setMessage(extractErrorMessage(error, EMAIL_GUIDE_MESSAGE));
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!email.trim()) {
      setMessage('이메일을 먼저 입력해주세요.');
      return;
    }

    if (!verificationCode.trim()) {
      setMessage('인증번호를 입력해주세요.');
      return;
    }

    setIsVerifyingCode(true);
    setMessage('');

    try {
      const result = await verifyEmailCodeApi({
        email: email.trim(),
        code: verificationCode.trim(),
      });

      if (!result.success) {
        setMessage(result.message ?? '인증번호 확인에 실패했습니다.');
        return;
      }

      setMessage(result.message ?? '인증번호 확인이 완료되었습니다.');
    } catch (error) {
      setMessage(extractErrorMessage(error, '인증번호 확인 중 오류가 발생했습니다.'));
    } finally {
      setIsVerifyingCode(false);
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

        <FormCard className="password-reset-card">
          <h2 className="password-reset-title">비밀번호 찾기</h2>

          <div className="password-reset-form-row">
            <label htmlFor="password-reset-email">이메일</label>
            <div className="password-reset-embedded-input-group">
              <input
                id="password-reset-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSendingCode}
              />
              <div className="password-reset-embedded-actions">
                <button type="button" onClick={handleSendVerification} disabled={isSendingCode}>
                  {isSendingCode ? (
                    <>
                      <span>발송</span>
                      <span>중</span>
                    </>
                  ) : (
                    <>
                      <span>인증</span>
                      <span>발송</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {shouldShowEmailGuideMessage ? (
            <p className="password-reset-inline-message">{EMAIL_GUIDE_MESSAGE}</p>
          ) : null}

          <div className="password-reset-form-row">
            <label htmlFor="password-reset-code">인증번호</label>
            <div className="password-reset-embedded-input-group">
              <input
                id="password-reset-code"
                type="text"
                value={verificationCode}
                onChange={(event) => setVerificationCode(event.target.value)}
              />
              <div className="password-reset-embedded-actions">
                <button type="button" onClick={handleVerifyCode} disabled={isVerifyingCode}>
                  {isVerifyingCode ? '확인중' : '확인'}
                </button>
              </div>
            </div>
          </div>

          <Input
            id="password-reset-next-password"
            label="새 비밀번호"
            type="password"
            value={nextPassword}
            onChange={setNextPassword}
            className="password-reset-input-row"
            labelClassName="password-reset-input-label"
            inputClassName="password-reset-input-field"
          />

          <div className="password-reset-form-row">
            <label htmlFor="password-reset-next-password-confirm">비밀번호 확인</label>
            <div className="password-reset-embedded-input-group">
              <input
                id="password-reset-next-password-confirm"
                type="password"
                value={nextPasswordConfirm}
                onChange={(event) => setNextPasswordConfirm(event.target.value)}
              />
              <div className="password-reset-embedded-actions">
                <button type="button">수정</button>
              </div>
            </div>
          </div>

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
              onClick={() => navigate('/login')}
              className="password-reset-main-button"
            >
              비밀번호 변경
            </button>
          </div>
        </FormCard>
      </div>
    </CityBackground>
  );
}
