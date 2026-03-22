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

export interface SendEmailCodeRequest {
  email: string;
}
export type SendEmailCodeResponse = ApiResponse<null>;

export interface SendPasswordResetEmailVerificationRequest {
  email: string;
}
export type SendPasswordResetEmailVerificationResponse = ApiResponse<null>;

export interface ResetPasswordRequest {
  email: string;
  newPassword: string;
}
export type ResetPasswordResponse = ApiResponse<null>;

export interface VerifyEmailCodeRequest {
  email: string;
  code: string;
}
export type VerifyEmailCodeResponse = ApiResponse<null>;

export interface SignupRequest {
  email: string;
  password: string;
  nickname: string;
}
export type SignupResponse = ApiResponse<null>;

export interface CheckEmailResponseData {
  available?: boolean;
  has_email?: boolean;
}
export type CheckEmailResponse = ApiResponse<CheckEmailResponseData | null>;
