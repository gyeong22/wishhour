export interface ApiResponse<T> {
  success: boolean;
  code: string;
  message: string | null;
  data: T;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginData {
  access_token: string;
  accessToken?: string;
}

export interface LoginResponse {
  success: boolean;
  code: string;
  message: string | null;
  data: LoginData | null;
}

// 이메일 인증코드 발송
export interface SendEmailCodeRequest {
  email: string;
}
export type SendEmailCodeResponse = ApiResponse<null>;

export interface SendPasswordResetEmailVerificationRequest {
  email: string;
}
export type SendPasswordResetEmailVerificationResponse = ApiResponse<null>;

// 이메일 인증번호 확인
export interface VerifyEmailCodeRequest {
  email: string;
  code: string;
}
export type VerifyEmailCodeResponse = ApiResponse<null>;

// 회원가입
export interface SignupRequest {
  email: string;
  password: string;
  nickname: string;
}
export type SignupResponse = ApiResponse<null>;

// 이메일 중복 검사
export interface CheckEmailResponseData {
  available?: boolean;
  has_email?: boolean;
}
export type CheckEmailResponse = ApiResponse<CheckEmailResponseData | null>;
