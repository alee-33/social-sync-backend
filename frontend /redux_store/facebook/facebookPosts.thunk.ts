import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../lib/axiosInstance';
import { FACEBOOK_API } from '../../lib/apiRoutes';
import {
  FacebookPost,
  FacebookPostCreatePayload,
  FacebookPostUpdatePayload,
  FacebookPostGeneratePayload,
  FacebookPostGenerateResponse,
  FacebookPostFilters,
} from '../../lib/types/facebook.types';

import type { AxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}

interface PostsResponse {
  posts: FacebookPost[];
  pagination: {
    hasNext: boolean;
    hasPrevious: boolean;
    nextCursor: string | null;
    previousCursor: string | null;
  };
  totalCount: number;
}

// ====================== FACEBOOK POSTS THUNKS ==================

/**
 * Create a new Facebook post with AI generation
 */
export const createFacebookPost = createAsyncThunk<
  FacebookPost,
  { userId: string; payload: FacebookPostCreatePayload },
  { rejectValue: string }
>('facebookPosts/createPost', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      FACEBOOK_API.POSTS.CREATE(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create Facebook post');
  }
});

/**
 * Create a custom Facebook post without AI generation
 */
export const createCustomFacebookPost = createAsyncThunk<
  FacebookPost,
  { userId: string; payload: FacebookPostCreatePayload },
  { rejectValue: string }
>('facebookPosts/createCustomPost', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      FACEBOOK_API.POSTS.CREATE_CUSTOM(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create custom Facebook post');
  }
});

/**
 * Get all Facebook posts for a user
 */
export const getUserFacebookPosts = createAsyncThunk<
  PostsResponse,
  { 
    userId: string; 
    filters?: FacebookPostFilters;
    limit?: number;
    offset?: number;
    cursor?: string;
  },
  { rejectValue: string }
>('facebookPosts/getUserPosts', async ({ userId, filters, limit, offset, cursor }, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (limit) params.limit = limit;
    if (offset) params.offset = offset;
    if (cursor) params.cursor = cursor;
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params[key] = value;
        }
      });
    }

    const response = await axiosInstance.get(
      FACEBOOK_API.POSTS.GET_USER_POSTS(userId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    
    return {
      posts: response.data.data.posts || response.data.data,
      pagination: response.data.data.pagination || {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      },
      totalCount: response.data.data.totalCount || response.data.data.length || 0,
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook posts');
  }
});

/**
 * Get a specific Facebook post
 */
export const getFacebookPost = createAsyncThunk<
  FacebookPost,
  { userId: string; postId: string },
  { rejectValue: string }
>('facebookPosts/getPost', async ({ userId, postId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(
      FACEBOOK_API.POSTS.GET_POST(userId, postId),
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook post');
  }
});

/**
 * Update a Facebook post
 */
export const updateFacebookPost = createAsyncThunk<
  FacebookPost,
  { userId: string; postId: string; payload: FacebookPostUpdatePayload },
  { rejectValue: string }
>('facebookPosts/updatePost', async ({ userId, postId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put(
      FACEBOOK_API.POSTS.UPDATE(userId, postId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to update Facebook post');
  }
});

/**
 * Delete a Facebook post
 */
export const deleteFacebookPost = createAsyncThunk<
  string,
  { userId: string; postId: string },
  { rejectValue: string }
>('facebookPosts/deletePost', async ({ userId, postId }, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(FACEBOOK_API.POSTS.DELETE(userId, postId));
    return postId;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to delete Facebook post');
  }
});

/**
 * Generate Facebook post content using AI
 */
export const generateFacebookPostContent = createAsyncThunk<
  FacebookPostGenerateResponse,
  FacebookPostGeneratePayload,
  { rejectValue: string }
>('facebookPosts/generateContent', async (payload, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      FACEBOOK_API.POSTS.GENERATE_CONTENT,
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to generate Facebook post content');
  }
});

/**
 * Schedule a Facebook post
 */
export const scheduleFacebookPost = createAsyncThunk<
  FacebookPost,
  { userId: string; payload: FacebookPostCreatePayload & { scheduledAt: string } },
  { rejectValue: string }
>('facebookPosts/schedulePost', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      FACEBOOK_API.POSTS.SCHEDULE(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to schedule Facebook post');
  }
});

/**
 * Get Facebook posts with advanced filtering
 */
export const getFilteredFacebookPosts = createAsyncThunk<
  PostsResponse,
  { 
    userId: string; 
    filters: FacebookPostFilters;
    sortBy?: 'date' | 'engagement' | 'likes' | 'comments' | 'shares';
    sortOrder?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
  },
  { rejectValue: string }
>('facebookPosts/getFilteredPosts', async ({ userId, filters, sortBy, sortOrder, limit, offset }, { rejectWithValue }) => {
  try {
    const params: any = {
      ...filters,
      sortBy: sortBy || 'date',
      sortOrder: sortOrder || 'desc',
    };
    if (limit) params.limit = limit;
    if (offset) params.offset = offset;

    const response = await axiosInstance.get(
      FACEBOOK_API.POSTS.GET_USER_POSTS(userId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    
    return {
      posts: response.data.data.posts || response.data.data,
      pagination: response.data.data.pagination || {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      },
      totalCount: response.data.data.totalCount || response.data.data.length || 0,
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch filtered Facebook posts');
  }
});

/**
 * Get Facebook post analytics
 */
export const getFacebookPostAnalytics = createAsyncThunk<
  any,
  { userId: string; postId: string; period?: string },
  { rejectValue: string }
>('facebookPosts/getPostAnalytics', async ({ userId, postId, period }, { rejectWithValue }) => {
  try {
    const params = period ? { period } : {};
    const response = await axiosInstance.get(
      FACEBOOK_API.POSTS.GET_POST(userId, postId),
      { 
        params: { ...params, include_analytics: true },
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data.analytics;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook post analytics');
  }
});

/**
 * Bulk delete Facebook posts
 */
export const bulkDeleteFacebookPosts = createAsyncThunk<
  string[],
  { userId: string; postIds: string[] },
  { rejectValue: string }
>('facebookPosts/bulkDelete', async ({ userId, postIds }, { rejectWithValue }) => {
  try {
    const deletePromises = postIds.map(postId =>
      axiosInstance.delete(FACEBOOK_API.POSTS.DELETE(userId, postId))
    );
    
    await Promise.all(deletePromises);
    return postIds;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to bulk delete Facebook posts');
  }
});

/**
 * Get Facebook post insights
 */
export const getFacebookPostInsights = createAsyncThunk<
  any,
  { userId: string; postId: string; metrics?: string[] },
  { rejectValue: string }
>('facebookPosts/getPostInsights', async ({ userId, postId, metrics }, { rejectWithValue }) => {
  try {
    const params = metrics ? { metrics: metrics.join(',') } : {};
    const response = await axiosInstance.get(
      FACEBOOK_API.POSTS.GET_POST(userId, postId),
      { 
        params: { ...params, include_insights: true },
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data.insights;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook post insights');
  }
});
