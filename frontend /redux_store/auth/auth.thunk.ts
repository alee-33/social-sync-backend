// src/store/auth/auth.thunk.ts

import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/lib/axiosInstance';
import { AUTH_API } from '@/lib/apiRoutes';

import type { AxiosRequestConfig } from 'axios';
interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}

// === Interfaces ===

interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
}

interface AuthResponse {
  accessToken: string;
  user: User;
}

interface RegisterPayload {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

// === Register User ===
export const registerUser = createAsyncThunk<
  AuthResponse,
  RegisterPayload,
  { rejectValue: string }
>('auth/registerUser', async (payload, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.post(AUTH_API.REGISTER, payload);

    console.log("data register", res.data.data)
    return res.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Registration failed');
  }
});

// === Login User ===
export const loginUser = createAsyncThunk<
  AuthResponse,
  LoginPayload,
  { rejectValue: string }
>('auth/loginUser', async (credentials, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.post(AUTH_API.LOGIN, credentials);

    return res.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Login failed');
  }
});

// === Refresh Access Token ===
export const refreshAccessToken = createAsyncThunk<
  { accessToken: string },
  void,
  { rejectValue: string }
>('auth/refreshAccessToken', async (_, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.post(
      AUTH_API.REFRESH,
      {},
      { suppressToast: true } as CustomAxiosRequestConfig
    );



    return { accessToken: res.data.data.accessToken };
  } catch (err: any) {
    return rejectWithValue('Session expired');
  }
});


// === Logout User ===
export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      await axiosInstance.post(AUTH_API.LOGOUT); // Backend clears cookie and invalidates refresh token

    } catch (err: any) {
      return rejectWithValue('Logout failed');
    }
  }
);


// === Google Login Handler (Thunk) ===
export const googleLogin = createAsyncThunk<
  AuthResponse,
  void,
  { rejectValue: string }
>('auth/googleLogin', async (_, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.get('/api/auth/google/complete', {
    });

    return res.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Google login failed');
  }
});
