import axios from 'axios';
import { useState } from 'react';
import './SignupPage.css';
import FormCard from '../components/ui/FormCard';
import {
  checkEmailApi,
  sendEmailCodeApi,
  verifyEmailCodeApi,
  signupApi,
} from '../features/auth/api';
import type { ApiResponse } from '../features/auth/types';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [emailCode, setEmailCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');

  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [message, setMessage] = useState('');

  const [isEmailChecked, setIsEmailChecked] = useState(false);
  const [isEmailAvailable, setIsEmailAvailable] = useState(false);

  const isPasswordMatched =
    password !== '' &&
    passwordConfirm !== '' &&
    password === passwordConfirm;

  const isPasswordMismatched =
    password !== '' &&
    passwordConfirm !== '' &&
    password !== passwordConfirm;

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

  const handleSendEmailCode = async () => {
    if (!isEmailChecked) {
      setMessage('이메일 중복확인을 먼저 해주세요.');
      return;
    }

    if (!isEmailAvailable) {
      setMessage('사용할 수 없는 이메일입니다.');
      return;
    }
    if (!email) {
      setMessage('이메일을 입력해주세요.');
      return;
    }

    try {
      const result = await sendEmailCodeApi({ email });

      if (result.success) {
        setIsCodeSent(true);
        setMessage('이메일 인증코드를 발송했습니다.');
      } else {
        setMessage(result.message ?? '이메일 인증코드 발송에 실패했습니다.');
      }
    } catch (error) {
      console.error('이메일 인증코드 발송 실패:', error);
      setMessage(
        extractErrorMessage(error, '이메일 인증코드 발송 중 오류가 발생했습니다.')
      );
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
        setMessage('이메일 인증이 완료되었습니다.');
      } else {
        setMessage(result.message ?? '이메일 인증에 실패했습니다.');
      }
    } catch (error) {
      console.error('이메일 인증 실패:', error);
      setMessage(
        extractErrorMessage(error, '이메일 인증 중 오류가 발생했습니다.')
      );
    }
  };

  const handleSignup = async () => {
    if (!email || !nickname || !password || !passwordConfirm) {
      setMessage('모든 항목을 입력해주세요.');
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
        setMessage('회원가입이 완료되었습니다.');
      } else {
        setMessage(result.message ?? '회원가입에 실패했습니다.');
      }
    } catch (error) {
      console.error('회원가입 실패:', error);
      setMessage(
        extractErrorMessage(error, '회원가입 중 오류가 발생했습니다.')
      );
    }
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
        result.data.available ?? (result.data.has_email !== undefined ? !result.data.has_email : false);
      setIsEmailChecked(true);
      setIsEmailAvailable(isAvailable);

      if (isAvailable) {
        setMessage('사용 가능한 이메일입니다.');
      } else {
        setMessage('이미 사용 중인 이메일입니다.');
      }
    } else {
      setMessage(result.message ?? '이메일 중복확인에 실패했습니다.');
    }
  } catch (error) {
    console.error('이메일 중복확인 실패:', error);
    setMessage(
      extractErrorMessage(error, '이메일 중복확인 중 오류가 발생했습니다.')
    );
  }
};

  return (
    <div className="signup-page">

      <FormCard className="signup-card">
        <h2 className="signup-title">회원가입</h2>

        <div className="signup-form-row">
          <label htmlFor="email">이메일</label>
          <div className="input-button-group">
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setIsEmailChecked(false);
                setIsEmailAvailable(false);
                setIsCodeSent(false);
                setIsEmailVerified(false);
                setEmailCode('');
              }}
              disabled={isEmailVerified}
            />
            <button type="button" onClick={handleCheckEmail} disabled={isEmailVerified}>
              중복확인
            </button>
            <button type="button" onClick={handleSendEmailCode} disabled={isEmailVerified}>
              인증 발송
            </button>
          </div>
        </div>

        <div className="signup-form-row">
          <label htmlFor="emailCode">인증코드</label>
          <div className="input-button-group">
            <input
              id="emailCode"
              type="text"
              value={emailCode}
              onChange={(e) => setEmailCode(e.target.value)}
              disabled={!isCodeSent || isEmailVerified}
            />
            <button
              type="button"
              onClick={handleVerifyEmailCode}
              disabled={!isCodeSent || isEmailVerified}
            >
              인증 확인
            </button>
          </div>
        </div>

        <div className="signup-form-row">
          <label htmlFor="nickname">닉네임</label>
          <input
            id="nickname"
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
        </div>

        <div className="signup-form-row">
          <label htmlFor="password">비밀번호</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="signup-form-row">
          <label htmlFor="passwordConfirm">비밀번호 확인</label>
          <input
            id="passwordConfirm"
            type="password"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
          />
        </div>

        {isPasswordMatched && (
          <p className="password-message success">비밀번호가 일치합니다.</p>
        )}

        {isPasswordMismatched && (
          <p className="password-message error">비밀번호가 일치하지 않습니다.</p>
        )}

        {isEmailChecked && isEmailAvailable && (
          <p className="password-message success">사용 가능한 이메일입니다.</p>
        )}

        {isEmailChecked && !isEmailAvailable && (
          <p className="password-message error">이미 사용 중인 이메일입니다.</p>
        )}

        {isEmailVerified && (
          <p className="password-message success">이메일 인증이 완료되었습니다.</p>
        )}

        {message && <p className="password-message">{message}</p>}

        <div className="signup-button-group">
          <button type="button" className="sub-button">
            돌아가기
          </button>
          <button type="button" className="main-button" onClick={handleSignup}>
            회원가입
          </button>
        </div>
      </FormCard>
    </div>
  );
}
