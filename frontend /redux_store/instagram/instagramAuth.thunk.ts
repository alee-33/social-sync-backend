import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../lib/axiosInstance';
import { INSTAGRAM_API } from '../../lib/apiRoutes';
import {
  InstagramAuthResponse,
  InstagramBusinessAuthPayload,
  InstagramBusinessCallbackPayload,
} from '../../lib/types/instagram.types';

import type { AxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}

// ====================== INSTAGRAM AUTH THUNKS ==================

/**
 * Initialize Instagram authentication (Traditional Facebook Login)
 * This will redirect the user to Facebook's OAuth page for Instagram
 */
export const initInstagramAuth = createAsyncThunk<
  void,
  { userId?: string },
  { rejectValue: string }
>('instagramAuth/initAuth', async ({ userId }, { rejectWithValue }) => {
  try {
    const params = userId ? { userId } : {};
    const response = await axiosInstance.get(INSTAGRAM_API.AUTH.INIT(userId), {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    // The backend should return a redirect URL or handle the redirect
    // This thunk is mainly for tracking the initiation
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to initialize Instagram authentication');
  }
});

/**
 * Handle Instagram OAuth callback (Traditional Facebook Login)
 * This is typically called after the user returns from Facebook OAuth
 */
export const handleInstagramCallback = createAsyncThunk<
  InstagramAuthResponse,
  { code: string; state?: string },
  { rejectValue: string }
>('instagramAuth/handleCallback', async ({ code, state }, { rejectWithValue }) => {
  try {
    const params: any = { code };
    if (state) params.state = state;
    
    const response = await axiosInstance.get(INSTAGRAM_API.AUTH.CALLBACK, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Instagram authentication callback failed');
  }
});

/**
 * Initialize Instagram Business Login authentication
 * This uses the new Business Login for Instagram flow
 */
export const initInstagramBusinessAuth = createAsyncThunk<
  { authUrl: string },
  InstagramBusinessAuthPayload,
  { rejectValue: string }
>('instagramAuth/initBusinessAuth', async (payload, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(INSTAGRAM_API.AUTH.BUSINESS_INIT, payload);
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to initialize Instagram Business authentication');
  }
});

/**
 * Handle Instagram Business Login callback
 * This is called after the user completes Business Login for Instagram
 */
export const handleInstagramBusinessCallback = createAsyncThunk<
  InstagramAuthResponse,
  InstagramBusinessCallbackPayload,
  { rejectValue: string }
>('instagramAuth/handleBusinessCallback', async (payload, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(INSTAGRAM_API.AUTH.BUSINESS_CALLBACK, payload);
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Instagram Business authentication callback failed');
  }
});

/**
 * Get Instagram authentication status for a user
 */
export const getInstagramAuthStatus = createAsyncThunk<
  InstagramAuthResponse,
  { userId: string },
  { rejectValue: string }
>('instagramAuth/getAuthStatus', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(INSTAGRAM_API.AUTH.STATUS(userId), {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to get Instagram authentication status');
  }
});

/**
 * Refresh Instagram access tokens
 */
export const refreshInstagramTokens = createAsyncThunk<
  { message: string },
  { userId: string },
  { rejectValue: string }
>('instagramAuth/refreshTokens', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.AUTH.REFRESH(userId),
      {},
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to refresh Instagram tokens');
  }
});

/**
 * Get Instagram account information
 */
export const getInstagramAccountInfo = createAsyncThunk<
  {
    username: string;
    name: string;
    instagramBusinessId?: string;
    instagramUserId?: string;
    followers_count: number;
    follows_count: number;
    media_count: number;
    is_verified: boolean;
    is_private: boolean;
    is_business: boolean;
    business_category?: string;
    contact_phone_number?: string;
    contact_email?: string;
  },
  { userId: string },
  { rejectValue: string }
>('instagramAuth/getAccountInfo', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(INSTAGRAM_API.AUTH.ACCOUNT(userId), {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to get Instagram account info');
  }
});

/**
 * Request data deletion (GDPR compliance)
 */
export const requestDataDeletion = createAsyncThunk<
  {
    confirmation_id: string;
    message: string;
    url: string;
  },
  {
    facebook_id?: string;
    email?: string;
    reason?: string;
  },
  { rejectValue: string }
>('instagramAuth/requestDataDeletion', async (payload, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(INSTAGRAM_API.AUTH.DELETION, payload);
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to request data deletion');
  }
});

/**
 * Get data deletion status
 */
export const getDataDeletionStatus = createAsyncThunk<
  {
    confirmation_id: string;
    status: string;
    message: string;
    estimated_completion: string;
  },
  { id: string },
  { rejectValue: string }
>('instagramAuth/getDataDeletionStatus', async ({ id }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(INSTAGRAM_API.AUTH.DELETION_STATUS(id), {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to get data deletion status');
  }
});

/**
 * Check if user is authenticated with Instagram
 * This is a utility thunk that can be used to check auth status without updating state
 */
export const checkInstagramAuth = createAsyncThunk<
  boolean,
  { userId: string },
  { rejectValue: string }
>('instagramAuth/checkAuth', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(INSTAGRAM_API.AUTH.STATUS(userId), {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    return response.data.data.isAuthenticated;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to check Instagram authentication');
  }
});

/**
 * Disconnect Instagram account
 * This will remove the Instagram connection for the user
 */
export const disconnectInstagram = createAsyncThunk<
  { message: string },
  { userId: string },
  { rejectValue: string }
>('instagramAuth/disconnect', async ({ userId }, { rejectWithValue }) => {
  try {
    // This would typically call a disconnect endpoint
    // For now, we'll use the delete user endpoint
    const response = await axiosInstance.delete(INSTAGRAM_API.USERS.DELETE_USER(userId));
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to disconnect Instagram account');
  }
});

/**
 * Get Instagram health status
 */
export const getInstagramHealth = createAsyncThunk<
  {
    success: boolean;
    message: string;
    timestamp: string;
    version: string;
    features: string[];
    endpoints: any;
  },
  void,
  { rejectValue: string }
>('instagramAuth/getHealth', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(INSTAGRAM_API.HEALTH, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to get Instagram health status');
  }
});

/**
 * Get Instagram API documentation
 */
export const getInstagramDocs = createAsyncThunk<
  {
    service: string;
    version: string;
    features: string[];
    endpoints: any;
    documentation: string;
  },
  void,
  { rejectValue: string }
>('instagramAuth/getDocs', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(INSTAGRAM_API.DOCS, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to get Instagram documentation');
  }
});
