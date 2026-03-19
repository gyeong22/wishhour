import axios from 'axios';

export const ACCESS_TOKEN_KEY = 'accessToken';

const apiClient = axios.create({
  //baseURL: 'http://localhost:8080',
  baseURL:'',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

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

apiClient.interceptors.request.use((config) => {
  const token = getStoredAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default apiClient;
