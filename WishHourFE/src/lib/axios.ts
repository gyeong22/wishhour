import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

export const ACCESS_TOKEN_KEY = 'accessToken';
export const AUTO_LOGIN_KEY = 'autoLogin';

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

type RefreshResponse = {
  success: boolean;
  code: string;
  message: string | null;
  data: {
    accessToken?: string;
    access_token?: string;
  } | null;
};

const apiClient = axios.create({
  //baseURL: 'http://localhost:8080',
  baseURL:'',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

const refreshClient = axios.create({
  //baseURL: 'http://localhost:8080',
  baseURL: '',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let refreshPromise: Promise<string | null> | null = null;

function getPersistentStorage() {
  return window.localStorage.getItem(AUTO_LOGIN_KEY) === 'true' ? window.localStorage : window.sessionStorage;
}

export function getStoredAccessToken() {
  return window.localStorage.getItem(ACCESS_TOKEN_KEY) ?? window.sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

export function storeAccessToken(token: string, autoLogin = false) {
  const nextStorage = autoLogin ? window.localStorage : window.sessionStorage;
  const otherStorage = autoLogin ? window.sessionStorage : window.localStorage;

  nextStorage.setItem(ACCESS_TOKEN_KEY, token);
  otherStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.setItem(AUTO_LOGIN_KEY, String(autoLogin));
}

export function clearAccessToken() {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(AUTO_LOGIN_KEY);
}

export function hasStoredAccessToken() {
  return Boolean(getStoredAccessToken());
}

function storeRefreshedAccessToken(token: string) {
  getPersistentStorage().setItem(ACCESS_TOKEN_KEY, token);
  const otherStorage = getPersistentStorage() === window.localStorage ? window.sessionStorage : window.localStorage;
  otherStorage.removeItem(ACCESS_TOKEN_KEY);
}

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await refreshClient.post<RefreshResponse>('/api/v1/auth/token/refresh');

        if (!response.data.success || !response.data.data) {
          clearAccessToken();
          return null;
        }

        const nextAccessToken =
          response.data.data.accessToken ?? response.data.data.access_token ?? null;

        if (!nextAccessToken) {
          clearAccessToken();
          return null;
        }

        storeRefreshedAccessToken(nextAccessToken);
        return nextAccessToken;
      } catch {
        clearAccessToken();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

function redirectToLogin() {
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
}

apiClient.interceptors.request.use((config) => {
  const token = getStoredAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (!originalRequest || error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const nextAccessToken = await refreshAccessToken();

    if (!nextAccessToken) {
      redirectToLogin();
      return Promise.reject(error);
    }

    originalRequest.headers = originalRequest.headers ?? {};
    originalRequest.headers.Authorization = `Bearer ${nextAccessToken}`;

    return apiClient(originalRequest);
  }
);

export default apiClient;
