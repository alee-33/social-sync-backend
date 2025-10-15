import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../lib/axiosInstance';
import { INSTAGRAM_API } from '../../lib/apiRoutes';
import {
  InstagramUser,
  InstagramUserStats,
  InstagramUserActivity,
  InstagramUserInsights,
  InstagramMediaInsights,
  InstagramUserUpdatePayload,
  InstagramFollowersInfo,
} from '../../lib/types/instagram.types';

import type { AxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}

// ====================== INSTAGRAM USERS THUNKS =================

/**
 * Get Instagram user profile
 */
export const getInstagramUser = createAsyncThunk<
  InstagramUser,
  { userId: string },
  { rejectValue: string }
>('instagramUsers/getUser', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(
      INSTAGRAM_API.USERS.GET_USER(userId),
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram user');
  }
});

/**
 * Update Instagram user profile
 */
export const updateInstagramUser = createAsyncThunk<
  InstagramUser,
  { userId: string; payload: InstagramUserUpdatePayload },
  { rejectValue: string }
>('instagramUsers/updateUser', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put(
      INSTAGRAM_API.USERS.UPDATE_USER(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to update Instagram user');
  }
});

/**
 * Delete Instagram user account
 */
export const deleteInstagramUser = createAsyncThunk<
  { message: string },
  { userId: string },
  { rejectValue: string }
>('instagramUsers/deleteUser', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.delete(INSTAGRAM_API.USERS.DELETE_USER(userId));
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to delete Instagram user');
  }
});

/**
 * Get Instagram user statistics
 */
export const getInstagramUserStats = createAsyncThunk<
  InstagramUserStats,
  { userId: string; period?: string },
  { rejectValue: string }
>('instagramUsers/getUserStats', async ({ userId, period }, { rejectWithValue }) => {
  try {
    const params = period ? { period } : {};
    const response = await axiosInstance.get(
      INSTAGRAM_API.USERS.GET_STATS(userId),
      { 
        params,
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram user stats');
  }
});

/**
 * Get Instagram user activity
 */
export const getInstagramUserActivity = createAsyncThunk<
  InstagramUserActivity[],
  { 
    userId: string; 
    period?: string;
    limit?: number;
    offset?: number;
  },
  { rejectValue: string }
>('instagramUsers/getUserActivity', async ({ userId, period, limit, offset }, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (period) params.period = period;
    if (limit) params.limit = limit;
    if (offset) params.offset = offset;

    const response = await axiosInstance.get(
      INSTAGRAM_API.USERS.GET_ACTIVITY(userId),
      { 
        params,
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram user activity');
  }
});

/**
 * Get Instagram user insights
 */
export const getInstagramUserInsights = createAsyncThunk<
  InstagramUserInsights,
  { 
    userId: string; 
    period?: string;
    since?: string;
    until?: string;
    metrics?: string[];
  },
  { rejectValue: string }
>('instagramUsers/getUserInsights', async ({ userId, period, since, until, metrics }, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (period) params.period = period;
    if (since) params.since = since;
    if (until) params.until = until;
    if (metrics) params.metrics = metrics.join(',');

    const response = await axiosInstance.get(
      INSTAGRAM_API.USERS.GET_INSIGHTS(userId),
      { 
        params,
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram user insights');
  }
});

/**
 * Get Instagram media insights
 */
export const getInstagramMediaInsights = createAsyncThunk<
  InstagramMediaInsights,
  { 
    userId: string; 
    mediaId: string; 
    period?: string;
    since?: string;
    until?: string;
    metrics?: string[];
  },
  { rejectValue: string }
>('instagramUsers/getMediaInsights', async ({ userId, mediaId, period, since, until, metrics }, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (period) params.period = period;
    if (since) params.since = since;
    if (until) params.until = until;
    if (metrics) params.metrics = metrics.join(',');

    const response = await axiosInstance.get(
      INSTAGRAM_API.USERS.MEDIA_INSIGHTS(userId, mediaId),
      { 
        params,
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram media insights');
  }
});

/**
 * Get Instagram followers
 */
export const getInstagramFollowers = createAsyncThunk<
  InstagramFollowersInfo,
  { 
    userId: string; 
    limit?: number;
    offset?: number;
    cursor?: string;
  },
  { rejectValue: string }
>('instagramUsers/getFollowers', async ({ userId, limit, offset, cursor }, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (limit) params.limit = limit;
    if (offset) params.offset = offset;
    if (cursor) params.cursor = cursor;

    const response = await axiosInstance.get(
      INSTAGRAM_API.USERS.GET_FOLLOWERS(userId),
      { 
        params,
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram followers');
  }
});

/**
 * Deactivate Instagram user account
 */
export const deactivateInstagramUser = createAsyncThunk<
  { message: string },
  { userId: string },
  { rejectValue: string }
>('instagramUsers/deactivateUser', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(INSTAGRAM_API.USERS.DEACTIVATE(userId));
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to deactivate Instagram user');
  }
});

/**
 * Export Instagram user data
 */
export const exportInstagramUserData = createAsyncThunk<
  any,
  { userId: string; format?: 'json' | 'csv' | 'pdf' },
  { rejectValue: string }
>('instagramUsers/exportUserData', async ({ userId, format = 'json' }, { rejectWithValue }) => {
  try {
    const params = { format };
    const response = await axiosInstance.get(
      INSTAGRAM_API.USERS.EXPORT(userId),
      { 
        params,
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to export Instagram user data');
  }
});

/**
 * Get Instagram user analytics
 */
export const getInstagramUserAnalytics = createAsyncThunk<
  any,
  { 
    userId: string; 
    period?: string;
    since?: string;
    until?: string;
    metrics?: string[];
  },
  { rejectValue: string }
>('instagramUsers/getUserAnalytics', async ({ userId, period, since, until, metrics }, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (period) params.period = period;
    if (since) params.since = since;
    if (until) params.until = until;
    if (metrics) params.metrics = metrics.join(',');

    const response = await axiosInstance.get(
      INSTAGRAM_API.USERS.GET_INSIGHTS(userId),
      { 
        params: { ...params, include_analytics: true },
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data.analytics;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram user analytics');
  }
});

/**
 * Get Instagram user dashboard data
 */
export const getInstagramUserDashboard = createAsyncThunk<
  {
    user: InstagramUser;
    stats: InstagramUserStats;
    activity: InstagramUserActivity[];
    insights: InstagramUserInsights;
    followers: InstagramFollowersInfo;
  },
  { userId: string; period?: string },
  { rejectValue: string }
>('instagramUsers/getUserDashboard', async ({ userId, period }, { rejectWithValue }) => {
  try {
    const params = period ? { period } : {};
    
    const [userResponse, statsResponse, activityResponse, insightsResponse, followersResponse] = await Promise.all([
      axiosInstance.get(INSTAGRAM_API.USERS.GET_USER(userId), { suppressToast: true } as CustomAxiosRequestConfig),
      axiosInstance.get(INSTAGRAM_API.USERS.GET_STATS(userId), { params, suppressToast: true } as CustomAxiosRequestConfig),
      axiosInstance.get(INSTAGRAM_API.USERS.GET_ACTIVITY(userId), { params, suppressToast: true } as CustomAxiosRequestConfig),
      axiosInstance.get(INSTAGRAM_API.USERS.GET_INSIGHTS(userId), { params, suppressToast: true } as CustomAxiosRequestConfig),
      axiosInstance.get(INSTAGRAM_API.USERS.GET_FOLLOWERS(userId), { suppressToast: true } as CustomAxiosRequestConfig),
    ]);

    return {
      user: userResponse.data.data,
      stats: statsResponse.data.data,
      activity: activityResponse.data.data,
      insights: insightsResponse.data.data,
      followers: followersResponse.data.data,
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram user dashboard');
  }
});

/**
 * Search Instagram users
 */
export const searchInstagramUsers = createAsyncThunk<
  InstagramUser[],
  { 
    query: string;
    limit?: number;
    offset?: number;
  },
  { rejectValue: string }
>('instagramUsers/searchUsers', async ({ query, limit, offset }, { rejectWithValue }) => {
  try {
    const params: any = { query };
    if (limit) params.limit = limit;
    if (offset) params.offset = offset;

    const response = await axiosInstance.get(
      INSTAGRAM_API.USERS.INSTAGRAM_DETAILS(''),
      { 
        params,
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data.users || [];
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to search Instagram users');
  }
});

/**
 * Get Instagram user details
 */
export const getInstagramUserDetails = createAsyncThunk<
  any,
  { userId: string },
  { rejectValue: string }
>('instagramUsers/getUserDetails', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(
      INSTAGRAM_API.USERS.INSTAGRAM_DETAILS(userId),
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram user details');
  }
});
