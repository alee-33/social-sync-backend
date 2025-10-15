import 'react-toastify/dist/ReactToastify.css';
import axios from 'axios';
import { handleResponseStatus, handleSuccessResponse } from './responseHandler';
import { refreshAccessToken, logoutUser } from '@/redux_store/auth/auth.thunk';
import type { AppDispatch } from '@/redux_store/store';

// Type declarations for Vite env variables
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
}

import type { AxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}


// axiosInstance.ts
let storeDispatch: AppDispatch | null = null;
let storeGetState: (() => any) | null = null;

export const injectStore = (
  dispatch: AppDispatch,
  getState: () => any
) => {
  storeDispatch = dispatch;
  storeGetState = getState;
};


declare global {
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}

const BACKEND_API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL
 
// === Create Axios Instance ===
const axiosInstance = axios.create({
  baseURL: BACKEND_API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true
});

// === Prevent GET Caching ===
axiosInstance.defaults.headers.get = {
  ...axiosInstance.defaults.headers.get,
  'Cache-Control': 'no-cache',
  Pragma: 'no-cache',
  'If-None-Match': '',
};



// === REQUEST INTERCEPTOR ===
axiosInstance.interceptors.request.use(
  (config) => {

    const token = storeGetState?.().auth?.token;
    const isAuthEndpoint =
      config.url?.includes('/api/auth/login') || config.url?.includes('/api/auth/register');

    if (token && !isAuthEndpoint) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.method === 'get') {
      config.params = {
        ...(config.params || {}),
        _t: Date.now(),
      };
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export const setAuthToken = (token: string | null) => {
  if (token) {
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete axiosInstance.defaults.headers.common['Authorization'];
  }
};


// === RESPONSE INTERCEPTOR ===
axiosInstance.interceptors.response.use(
  (response) => {
    const config = response.config as CustomAxiosRequestConfig;
    const suppressToast = config.suppressToast;

    if (!suppressToast && response?.data?.message && config.method !== 'get') {
      setTimeout(() => handleSuccessResponse(response.data.message), 0);
    }

    return response;
  },
  async (error) => {
    const originalRequest = error.config as CustomAxiosRequestConfig;
    const suppressToast = originalRequest.suppressToast;
    const status = error?.response?.status;
    const message = error?.response?.data?.message;

    const isAuthEndpoint =
      originalRequest.url?.includes('/api/auth/login') || originalRequest.url?.includes('/api/auth/register');

    if ((status === 401 || status === 403) && !originalRequest._retry && !isAuthEndpoint && storeDispatch) {
      originalRequest._retry = true;


    try {
  const res = await storeDispatch(refreshAccessToken()).unwrap();
  const newAccessToken = res.accessToken;

  // ✅ This is the fix
  setAuthToken(newAccessToken);

  originalRequest.headers = {
    ...(originalRequest.headers || {}),
    Authorization: `Bearer ${newAccessToken}`,
  };

  return axiosInstance(originalRequest);
} catch (refreshError) {
  storeDispatch(logoutUser());
  return Promise.reject(refreshError);
}

    }

    if (!suppressToast) {
      setTimeout(() => handleResponseStatus(status, message), 0);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
