import apiClient from '../../lib/axios';
import type {
  CheckEmailResponse,
  LoginRequest,
  LoginResponse,
  SendEmailCodeRequest,
  SendEmailCodeResponse,
  SendPasswordResetEmailVerificationRequest,
  SendPasswordResetEmailVerificationResponse,
  SignupRequest,
  SignupResponse,
  VerifyEmailCodeRequest,
  VerifyEmailCodeResponse,
} from './types';

export async function loginApi(loginData: LoginRequest): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/api/v1/auth/login', loginData, {
    headers: {
      'Content-Type': 'application/json',
    },
    withCredentials: true,
  });

  return response.data;
}

export async function logoutApi() {
  const response = await apiClient.post('/api/v1/auth/logout');
  return response.data;
}

// 회원가입 이메일 인증 보내기 (인증X)
export async function sendEmailCodeApi(
  data: SendEmailCodeRequest
): Promise<SendEmailCodeResponse> {
  const response = await apiClient.post('/api/v1/auth/email-verifications', data, {
    withCredentials: false,
  });

  return response.data;
}

// 비밀번호 찾기 이메일 인증 보내기 (인증O...?)
export async function sendPasswordResetEmailVerificationApi(
  data: SendPasswordResetEmailVerificationRequest
): Promise<SendPasswordResetEmailVerificationResponse> {
  const response = await apiClient.post('/api/v1/auth/password-resets/email-verifications', data);
  return response.data;
}

// 이메일 인증 코드 확인 (인증X)
export async function verifyEmailCodeApi(
  data: VerifyEmailCodeRequest
): Promise<VerifyEmailCodeResponse> {
  const response = await apiClient.post('/api/v1/auth/email-verifications/confirm', data);
  return response.data;
}

export async function signupApi(data: SignupRequest): Promise<SignupResponse> {
  const response = await apiClient.post('/api/v1/auth/signup', data, {
    withCredentials: false,
  });

  return response.data;
}

// 이메일 중복 확인
export async function checkEmailApi(email: string): Promise<CheckEmailResponse> {
  const response = await apiClient.get('/api/v1/auth/email/check', {
    params: { email },
    withCredentials: false,
  });

  return response.data;
}
