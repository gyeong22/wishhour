import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import CustomInput from '../components/ui/CustomInput';
import CustomInputWithAction from '../components/ui/CustomInputWithAction';
import FormCard from '../components/ui/FormCard';
import GoldButton from '../components/ui/GoldButton';
import {
  resetPasswordApi,
  sendPasswordResetEmailVerificationApi,
  verifyPasswordResetEmailCodeApi,
} from '../features/auth/api';
import type { ApiResponse } from '../features/auth/types';

const EMAIL_GUIDE_MESSAGE = '인증번호 전송 중 오류가 발생했습니다.';
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 20;
const PASSWORD_LETTER_REGEX = /[A-Za-z]/;
const PASSWORD_NUMBER_REGEX = /\d/;
const PASSWORD_ALLOWED_REGEX = /^[A-Za-z\d]+$/;

const CARD_MAX_W = 'w-full max-w-[75vw] md:max-w-[45vw] lg:max-w-[26.39vw]';
const CARD_PADDING = 'px-[4.7vw] py-[6.3vw] md:px-[2.8vw] md:py-[3.8vw] lg:px-[1.67vw] lg:py-[2.22vw]';
const TITLE_TEXT = 'mb-[6.3vw] text-center font-ui text-[7.1vw] text-text-main md:mb-[3.8vw] md:text-[4.3vw] lg:mb-[2.22vw] lg:text-[2.5vw]';
const FORM_ROW = 'mb-[3.2vw] flex min-w-0 items-center gap-[2vw] md:mb-[1.9vw] md:gap-[1.2vw] lg:mb-[1.11vw] lg:gap-[0.69vw]';
const LABEL_TEXT = 'w-[17vw] shrink-0 whitespace-nowrap text-left font-ui text-[2.8vw] text-text-main md:w-[10.2vw] md:text-[1.65vw] lg:w-[6vw] lg:text-[0.97vw]';
const INLINE_MESSAGE = 'mt-[-1.6vw] mb-[3.2vw] text-right font-ui text-[2.4vw] md:mt-[-1vw] md:mb-[1.9vw] md:text-[1.4vw] lg:mt-[-0.56vw] lg:mb-[1.11vw] lg:text-[0.83vw]';
const STATUS_MESSAGE = 'mt-[-1.6vw] mb-[3.2vw] text-right font-ui text-[2.4vw] md:mt-[-1vw] md:mb-[1.9vw] md:text-[1.4vw] lg:mt-[-0.56vw] lg:mb-[1.11vw] lg:text-[0.83vw]';
const PRIMARY_BUTTON = 'h-[6.5vw] w-[24vw] rounded-[0.6vw] text-[2.4vw] md:h-[3.9vw] md:w-[14.2vw] md:rounded-[0.34vw] md:text-[1.4vw] lg:h-[2.3vw] lg:w-[8.33vw] lg:rounded-[0.2vw] lg:text-[0.85vw]';
const ACTION_INPUT_BUTTON_CLASS = 'bg-[#4C4473] text-white';
const WIDE_ACTION_INPUT_BUTTON_CLASS = 'w-[14vw] md:w-[8.3vw] lg:w-[4.86vw]';
const WIDE_ACTION_INPUT_FIELD_CLASS = 'pr-[2vw] md:pr-[1.2vw] lg:pr-[0.69vw]';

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

  const isPasswordLengthValid =
    nextPassword.length >= MIN_PASSWORD_LENGTH &&
    nextPassword.length <= MAX_PASSWORD_LENGTH;
  const hasPasswordLetter = PASSWORD_LETTER_REGEX.test(nextPassword);
  const hasPasswordNumber = PASSWORD_NUMBER_REGEX.test(nextPassword);
  const isPasswordAllowed = PASSWORD_ALLOWED_REGEX.test(nextPassword);
  const isPasswordRuleValid =
    isPasswordLengthValid &&
    hasPasswordLetter &&
    hasPasswordNumber &&
    isPasswordAllowed;
  const isPasswordMatched =
    nextPassword !== '' &&
    nextPasswordConfirm !== '' &&
    nextPassword === nextPasswordConfirm;
  const isPasswordMismatched =
    nextPassword !== '' &&
    nextPasswordConfirm !== '' &&
    nextPassword !== nextPasswordConfirm;
  const isResetButtonDisabled = isResettingPassword;

  const passwordRuleMessage =
    nextPassword && !isPasswordRuleValid
      ? '영문과 숫자를 포함해 8~20자로 입력해주세요.'
      : '';
  const passwordMatchMessage = isPasswordMatched
    ? '비밀번호가 일치합니다.'
    : isPasswordMismatched
      ? '비밀번호가 일치하지 않습니다.'
      : '';
  const passwordMatchMessageClass = isPasswordMatched ? 'text-[#4b47ff]' : 'text-[#b14a2f]';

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
      setMessage('영문과 숫자를 포함해 8~20자로 입력해주세요.');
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
    <CityBackground fixedToViewport contentClassName="flex min-h-dvh flex-col pb-[12.22vw]">
      <Header showTitle={false} />
      <SideMenu />
      <button type="button" aria-label="메뉴" className="hidden">
        <span className="block h-1 w-6.75 rounded-full bg-text-accent" />
        <span className="ml-1.25 block h-1 w-6.75 rounded-full bg-text-accent" />
        <span className="block h-1 w-6.75 rounded-full bg-text-accent" />
      </button>

      <div className="relative z-10 mx-auto flex w-full flex-1 flex-col items-center px-[4.7vw] pt-[calc(5vh+17vw)] md:px-[2.8vw] md:pt-[calc(5vh+10vw)] lg:px-[1.67vw] lg:pt-[calc(5vh+6vw)]">
        <button
          type="button"
          id="project-title"
          onClick={() => navigate('/')}
          className="fixed left-1/2 top-[2.5vh] z-20 -translate-x-1/2 cursor-pointer border-none bg-transparent p-0 text-center text-[12vw] font-light tracking-[0.2vw] whitespace-nowrap text-text-white md:text-[8vw] lg:text-[6vw]"
        >
          WISH HOUR
        </button>

        <FormCard
          className={`${CARD_MAX_W} border border-white/70 bg-white/55`}
          style={{ padding: 0 }}
        >
          <div className={CARD_PADDING}>
            <h2 className={TITLE_TEXT}>비밀번호 찾기</h2>

            <div className={FORM_ROW}>
              <label htmlFor="password-reset-email" className={LABEL_TEXT}>
                이메일
              </label>
              <CustomInputWithAction
                id="password-reset-email"
                type="email"
                value={email}
                onChange={(value) => {
                  setEmail(value);
                  setEmailMessage('');
                  setCodeMessage('');
                  setMessage('');
                  setIsCodeVerified(false);
                }}
                disabled={isSendingCode}
                actionLabel={isSendingCode ? '전송중' : '인증전송'}
                onActionClick={handleSendVerification}
                actionDisabled={isSendingCode}
                actionClassName={`${ACTION_INPUT_BUTTON_CLASS} ${WIDE_ACTION_INPUT_BUTTON_CLASS}`}
                inputClassName={WIDE_ACTION_INPUT_FIELD_CLASS}
              />
            </div>

            <p className={`${INLINE_MESSAGE} ${emailMessage ? 'visible text-text-main' : 'invisible'}`}>
              {emailMessage || '\u00A0'}
            </p>

            <div className={FORM_ROW}>
              <label htmlFor="password-reset-code" className={LABEL_TEXT}>
                인증번호
              </label>
              <CustomInputWithAction
                id="password-reset-code"
                type="text"
                value={verificationCode}
                onChange={(value) => {
                  setVerificationCode(value);
                  setCodeMessage('');
                  setMessage('');
                  setIsCodeVerified(false);
                }}
                actionLabel={isVerifyingCode ? '확인중' : '확인'}
                onActionClick={handleVerifyCode}
                actionDisabled={isVerifyingCode}
                actionClassName={ACTION_INPUT_BUTTON_CLASS}
              />
            </div>

            <p className={`${INLINE_MESSAGE} ${codeMessage ? 'visible text-text-main' : 'invisible'}`}>
              {codeMessage || '\u00A0'}
            </p>

            <div className={FORM_ROW}>
              <label htmlFor="password-reset-next-password" className={LABEL_TEXT}>
                새 비밀번호
              </label>
              <CustomInput
                id="password-reset-next-password"
                type="password"
                value={nextPassword}
                onChange={(value) => {
                  setNextPassword(value);
                  setMessage('');
                }}
              />
            </div>

            <p className={`${STATUS_MESSAGE} ${passwordRuleMessage ? 'visible text-[#b14a2f]' : 'invisible'}`}>
              {passwordRuleMessage || '\u00A0'}
            </p>

            <div className={FORM_ROW}>
              <label htmlFor="password-reset-next-password-confirm" className={LABEL_TEXT}>
                비밀번호 확인
              </label>
              <CustomInput
                id="password-reset-next-password-confirm"
                type="password"
                value={nextPasswordConfirm}
                onChange={(value) => {
                  setNextPasswordConfirm(value);
                  setMessage('');
                }}
              />
            </div>

            <p
              className={`${STATUS_MESSAGE} ${
                passwordMatchMessage ? `visible ${passwordMatchMessageClass}` : 'invisible'
              }`}
            >
              {passwordMatchMessage || '\u00A0'}
            </p>

            <p className={`${STATUS_MESSAGE} ${message ? 'visible text-text-main' : 'invisible'}`}>
              {message || '\u00A0'}
            </p>

            <div className="flex justify-center">
              <GoldButton
                onClick={() => void handleResetPassword()}
                className={PRIMARY_BUTTON}
                disabled={isResetButtonDisabled}
              >
                {isResettingPassword ? '변경중...' : '비밀번호 변경'}
              </GoldButton>
            </div>
          </div>
        </FormCard>
      </div>
    </CityBackground>
  );
}
