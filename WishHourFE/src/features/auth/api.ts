import apiClient from '../../lib/axios'
import type {
    LoginRequest,
    LoginResponse,
  SendEmailCodeRequest,
  SendEmailCodeResponse,
  SendPasswordResetEmailVerificationRequest,
  SendPasswordResetEmailVerificationResponse,
  VerifyEmailCodeRequest,
  VerifyEmailCodeResponse,
  SignupRequest,
  SignupResponse,
  CheckEmailResponse,
} from './types';

export async function loginApi(loginData: LoginRequest): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>(
    '/api/v1/auth/login',
    loginData,
    {
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true,
    }
  );

  return response.data;
}

// 이메일 인증코드 발송
export async function sendEmailCodeApi(
  data: SendEmailCodeRequest
): Promise<SendEmailCodeResponse> {
  const response = await apiClient.post('/api/v1/auth/email-verifications', data, {
        withCredentials: false
    });
  return response.data;
}

export async function sendPasswordResetEmailVerificationApi(
  data: SendPasswordResetEmailVerificationRequest
): Promise<SendPasswordResetEmailVerificationResponse> {
  const response = await apiClient.post(
    '/api/v1/auth/password-resets/email-verifications',
    data
  );

  return response.data;
}

// 이메일 인증번호 확인
export async function verifyEmailCodeApi(
  data: VerifyEmailCodeRequest
): Promise<VerifyEmailCodeResponse> {
    // 이메일 확인 api 다시 체크할것
  const response = await apiClient.post('/api/v1/auth/email-verifications/confirm', data);
  return response.data;
}

// 회원가입
export async function signupApi(
  data: SignupRequest
): Promise<SignupResponse> {
  const response = await apiClient.post('/api/v1/auth/signup', data, {
        withCredentials: false,
  });
  return response.data;
}

export async function checkEmailApi(email: string): Promise<CheckEmailResponse> {
  const response = await apiClient.get('/api/v1/auth/email/check', {
    params: { email },
    withCredentials: false,
  });

  return response.data;
}
