import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../lib/axiosInstance';
import { FACEBOOK_API } from '../../lib/apiRoutes';
import {
  FacebookUser,
  FacebookUserStats,
  FacebookUserActivity,
  FacebookUserUpdatePayload,
  FacebookPageDetails,
  FacebookUserDetails,
} from '../../lib/types/facebook.types';

import type { AxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}

// ====================== FACEBOOK USERS THUNKS ==================

/**
 * Get Facebook user profile
 */
export const getFacebookUser = createAsyncThunk<
  FacebookUser,
  { userId: string },
  { rejectValue: string }
>('facebookUsers/getUser', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(
      FACEBOOK_API.USERS.GET_USER(userId),
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook user');
  }
});

/**
 * Update Facebook user profile
 */
export const updateFacebookUser = createAsyncThunk<
  FacebookUser,
  { userId: string; payload: FacebookUserUpdatePayload },
  { rejectValue: string }
>('facebookUsers/updateUser', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put(
      FACEBOOK_API.USERS.UPDATE_USER(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to update Facebook user');
  }
});

/**
 * Delete Facebook user account
 */
export const deleteFacebookUser = createAsyncThunk<
  { message: string },
  { userId: string },
  { rejectValue: string }
>('facebookUsers/deleteUser', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.delete(FACEBOOK_API.USERS.DELETE_USER(userId));
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to delete Facebook user');
  }
});

/**
 * Get Facebook user statistics
 */
export const getFacebookUserStats = createAsyncThunk<
  FacebookUserStats,
  { userId: string; period?: string },
  { rejectValue: string }
>('facebookUsers/getUserStats', async ({ userId, period }, { rejectWithValue }) => {
  try {
    const params = period ? { period } : {};
    const response = await axiosInstance.get(
      FACEBOOK_API.USERS.GET_STATS(userId),
      { 
        params,
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook user stats');
  }
});

/**
 * Get Facebook user activity
 */
export const getFacebookUserActivity = createAsyncThunk<
  FacebookUserActivity[],
  { 
    userId: string; 
    period?: string;
    limit?: number;
    offset?: number;
  },
  { rejectValue: string }
>('facebookUsers/getUserActivity', async ({ userId, period, limit, offset }, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (period) params.period = period;
    if (limit) params.limit = limit;
    if (offset) params.offset = offset;

    const response = await axiosInstance.get(
      FACEBOOK_API.USERS.GET_ACTIVITY(userId),
      { 
        params,
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook user activity');
  }
});

/**
 * Deactivate Facebook user account
 */
export const deactivateFacebookUser = createAsyncThunk<
  { message: string },
  { userId: string },
  { rejectValue: string }
>('facebookUsers/deactivateUser', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(FACEBOOK_API.USERS.DEACTIVATE(userId));
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to deactivate Facebook user');
  }
});

/**
 * Export Facebook user data
 */
export const exportFacebookUserData = createAsyncThunk<
  any,
  { userId: string; format?: 'json' | 'csv' | 'pdf' },
  { rejectValue: string }
>('facebookUsers/exportUserData', async ({ userId, format = 'json' }, { rejectWithValue }) => {
  try {
    const params = { format };
    const response = await axiosInstance.get(
      FACEBOOK_API.USERS.EXPORT(userId),
      { 
        params,
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to export Facebook user data');
  }
});

/**
 * Get Facebook page details
 */
export const getFacebookPageDetails = createAsyncThunk<
  FacebookPageDetails,
  void,
  { rejectValue: string }
>('facebookUsers/getPageDetails', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(
      FACEBOOK_API.USERS.PAGE_DETAILS,
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook page details');
  }
});

/**
 * Get Facebook user details
 */
export const getFacebookUserDetails = createAsyncThunk<
  FacebookUserDetails,
  void,
  { rejectValue: string }
>('facebookUsers/getUserDetails', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(
      FACEBOOK_API.USERS.FACEBOOK_DETAILS,
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook user details');
  }
});

/**
 * Get Facebook user analytics
 */
export const getFacebookUserAnalytics = createAsyncThunk<
  any,
  { 
    userId: string; 
    period?: string;
    metrics?: string[];
  },
  { rejectValue: string }
>('facebookUsers/getUserAnalytics', async ({ userId, period, metrics }, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (period) params.period = period;
    if (metrics) params.metrics = metrics.join(',');

    const response = await axiosInstance.get(
      FACEBOOK_API.USERS.GET_STATS(userId),
      { 
        params: { ...params, include_analytics: true },
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data.analytics;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook user analytics');
  }
});

/**
 * Get Facebook user insights
 */
export const getFacebookUserInsights = createAsyncThunk<
  any,
  { 
    userId: string; 
    period?: string;
    metrics?: string[];
  },
  { rejectValue: string }
>('facebookUsers/getUserInsights', async ({ userId, period, metrics }, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (period) params.period = period;
    if (metrics) params.metrics = metrics.join(',');

    const response = await axiosInstance.get(
      FACEBOOK_API.USERS.GET_STATS(userId),
      { 
        params: { ...params, include_insights: true },
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data.insights;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook user insights');
  }
});

/**
 * Get Facebook user dashboard data
 */
export const getFacebookUserDashboard = createAsyncThunk<
  {
    user: FacebookUser;
    stats: FacebookUserStats;
    activity: FacebookUserActivity[];
    pageDetails: FacebookPageDetails;
  },
  { userId: string; period?: string },
  { rejectValue: string }
>('facebookUsers/getUserDashboard', async ({ userId, period }, { rejectWithValue }) => {
  try {
    const params = period ? { period } : {};
    
    const [userResponse, statsResponse, activityResponse, pageResponse] = await Promise.all([
      axiosInstance.get(FACEBOOK_API.USERS.GET_USER(userId), { suppressToast: true } as CustomAxiosRequestConfig),
      axiosInstance.get(FACEBOOK_API.USERS.GET_STATS(userId), { params, suppressToast: true } as CustomAxiosRequestConfig),
      axiosInstance.get(FACEBOOK_API.USERS.GET_ACTIVITY(userId), { params, suppressToast: true } as CustomAxiosRequestConfig),
      axiosInstance.get(FACEBOOK_API.USERS.PAGE_DETAILS, { suppressToast: true } as CustomAxiosRequestConfig),
    ]);

    return {
      user: userResponse.data.data,
      stats: statsResponse.data.data,
      activity: activityResponse.data.data,
      pageDetails: pageResponse.data.data,
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook user dashboard');
  }
});

/**
 * Search Facebook users
 */
export const searchFacebookUsers = createAsyncThunk<
  FacebookUser[],
  { 
    query: string;
    limit?: number;
    offset?: number;
  },
  { rejectValue: string }
>('facebookUsers/searchUsers', async ({ query, limit, offset }, { rejectWithValue }) => {
  try {
    const params: any = { query };
    if (limit) params.limit = limit;
    if (offset) params.offset = offset;

    const response = await axiosInstance.get(
      FACEBOOK_API.USERS.FACEBOOK_DETAILS,
      { 
        params,
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data.users || [];
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to search Facebook users');
  }
});
