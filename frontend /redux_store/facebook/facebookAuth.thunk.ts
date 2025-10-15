import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../lib/axiosInstance';
import { FACEBOOK_API } from '../../lib/apiRoutes';
import {
  FacebookAuthResponse,
  FacebookManualUserPayload,
} from '../../lib/types/facebook.types';

import type { AxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}

// ====================== FACEBOOK AUTH THUNKS ===================

/**
 * Initialize Facebook OAuth authentication
 * This will redirect the user to Facebook's OAuth page
 */
export const initFacebookAuth = createAsyncThunk<
  void,
  { userId?: string },
  { rejectValue: string }
>('facebookAuth/initAuth', async ({ userId }, { rejectWithValue }) => {
  try {
    const params = userId ? { userId } : {};
    const response = await axiosInstance.get(FACEBOOK_API.AUTH.INIT, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    // The backend should return a redirect URL or handle the redirect
    // This thunk is mainly for tracking the initiation
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to initialize Facebook authentication');
  }
});

/**
 * Handle Facebook OAuth callback
 * This is typically called after the user returns from Facebook OAuth
 */
export const handleFacebookCallback = createAsyncThunk<
  FacebookAuthResponse,
  { code: string; state?: string },
  { rejectValue: string }
>('facebookAuth/handleCallback', async ({ code, state }, { rejectWithValue }) => {
  try {
    const params: any = { code };
    if (state) params.state = state;
    
    const response = await axiosInstance.get(FACEBOOK_API.AUTH.CALLBACK, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Facebook authentication callback failed');
  }
});

/**
 * Create a manual Facebook user for testing purposes
 */
export const createManualFacebookUser = createAsyncThunk<
  { userId: string; pageId: string },
  FacebookManualUserPayload,
  { rejectValue: string }
>('facebookAuth/createManualUser', async (payload, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(FACEBOOK_API.AUTH.MANUAL_CREATE, payload);
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create manual Facebook user');
  }
});

/**
 * Get Facebook authentication status for a user
 */
export const getFacebookAuthStatus = createAsyncThunk<
  FacebookAuthResponse,
  { userId: string },
  { rejectValue: string }
>('facebookAuth/getAuthStatus', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(FACEBOOK_API.AUTH.STATUS(userId), {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to get Facebook authentication status');
  }
});

/**
 * Refresh Facebook access tokens
 */
export const refreshFacebookTokens = createAsyncThunk<
  { message: string },
  { userId: string },
  { rejectValue: string }
>('facebookAuth/refreshTokens', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      FACEBOOK_API.AUTH.REFRESH(userId),
      {},
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to refresh Facebook tokens');
  }
});

/**
 * Check if user is authenticated with Facebook
 * This is a utility thunk that can be used to check auth status without updating state
 */
export const checkFacebookAuth = createAsyncThunk<
  boolean,
  { userId: string },
  { rejectValue: string }
>('facebookAuth/checkAuth', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(FACEBOOK_API.AUTH.STATUS(userId), {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    return response.data.data.isAuthenticated;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to check Facebook authentication');
  }
});

/**
 * Disconnect Facebook account
 * This will remove the Facebook connection for the user
 */
export const disconnectFacebook = createAsyncThunk<
  { message: string },
  { userId: string },
  { rejectValue: string }
>('facebookAuth/disconnect', async ({ userId }, { rejectWithValue }) => {
  try {
    // This would typically call a disconnect endpoint
    // For now, we'll use the delete user endpoint
    const response = await axiosInstance.delete(FACEBOOK_API.USERS.DELETE_USER(userId));
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to disconnect Facebook account');
  }
});

/**
 * Get Facebook page details
 */
export const getFacebookPageDetails = createAsyncThunk<
  any,
  void,
  { rejectValue: string }
>('facebookAuth/getPageDetails', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(FACEBOOK_API.USERS.PAGE_DETAILS, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to get Facebook page details');
  }
});

/**
 * Get Facebook user details
 */
export const getFacebookUserDetails = createAsyncThunk<
  any,
  void,
  { rejectValue: string }
>('facebookAuth/getUserDetails', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(FACEBOOK_API.USERS.FACEBOOK_DETAILS, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to get Facebook user details');
  }
});
