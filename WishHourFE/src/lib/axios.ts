import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

export const ACCESS_TOKEN_KEY = 'accessToken';

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

const AUTH_REFRESH_EXCLUDED_PATHS = [
  '/api/v1/auth/login',
  '/api/v1/auth/signup',
  '/api/v1/auth/token/refresh',
];

type RefreshResponse = {
  success: boolean;
  code: string;
  message: string | null;
  data: {
    accessToken?: string;
    access_token?: string;
  } | null;
};

export let cachedCountryId: number | null = null;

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

export function getStoredAccessToken() {
  return window.sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

export function storeAccessToken(token: string) {
  window.sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function clearAccessToken() {
  window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
}

export function hasStoredAccessToken() {
  return Boolean(getStoredAccessToken());
}

export async function refreshAccessToken() {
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

        storeAccessToken(nextAccessToken);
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

export async function handleGoogleOAuthCallback(code: string, state: string) {
  try {
    const response = await apiClient.post('/api/v1/auth/google/callback', {
      code,
      state,
    });

    if (!response.data.success || !response.data.data) {
      throw new Error('Invalid response');
    }

    const accessToken = response.data.data.accessToken ?? response.data.data.access_token;

    if (!accessToken) {
      throw new Error('No access token in response');
    }

    storeAccessToken(accessToken);
    return accessToken;
  } catch (error) {
    console.error('Google OAuth callback failed:', error);
    throw error;
  }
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

  if (cachedCountryId) {
    config.headers['X-Country-Id'] = cachedCountryId;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    const countryId = response.headers['x-country-id'];
    if (countryId) {
      cachedCountryId = parseInt(countryId, 10);
    }
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const requestUrl = originalRequest?.url ?? '';
    const hasStoredToken = hasStoredAccessToken();
    const isRefreshExcludedRequest = AUTH_REFRESH_EXCLUDED_PATHS.some((path) =>
      requestUrl.includes(path)
    );

    if (
      !originalRequest ||
      error.response?.status !== 401 ||
      originalRequest._retry ||
      isRefreshExcludedRequest ||
      !hasStoredToken
    ) {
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
