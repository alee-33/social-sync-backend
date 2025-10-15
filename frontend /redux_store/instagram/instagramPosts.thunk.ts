import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../lib/axiosInstance';
import { INSTAGRAM_API } from '../../lib/apiRoutes';
import {
  InstagramMedia,
  InstagramContainer,
  InstagramMediaCreatePayload,
  InstagramCarouselPayload,
  InstagramBatchPublishPayload,
  InstagramContainerCreatePayload,
  InstagramCarouselContainerPayload,
  InstagramVideoUploadPayload,
  InstagramMediaFilters,
} from '../../lib/types/instagram.types';

import type { AxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}

interface MediaResponse {
  media: InstagramMedia[];
  pagination: {
    hasNext: boolean;
    hasPrevious: boolean;
    nextCursor: string | null;
    previousCursor: string | null;
  };
  totalCount: number;
}

interface BatchPublishResponse {
  total_posts: number;
  successful_posts: number;
  failed_posts: number;
  results: Array<{
    index: number;
    success: boolean;
    result?: InstagramMedia;
    error?: string;
  }>;
  errors: Array<{
    index: number;
    error: string;
    post_data: any;
  }>;
}

// ====================== INSTAGRAM POSTS THUNKS =================

/**
 * Create Instagram media container
 */
export const createInstagramContainer = createAsyncThunk<
  InstagramContainer,
  { userId: string; payload: InstagramContainerCreatePayload },
  { rejectValue: string }
>('instagramPosts/createContainer', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.POSTS.CONTAINER(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create Instagram container');
  }
});

/**
 * Create Instagram carousel container
 */
export const createInstagramCarouselContainer = createAsyncThunk<
  InstagramContainer,
  { userId: string; payload: InstagramCarouselContainerPayload },
  { rejectValue: string }
>('instagramPosts/createCarouselContainer', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.POSTS.CAROUSEL_CONTAINER(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create Instagram carousel container');
  }
});

/**
 * Check Instagram container status
 */
export const checkInstagramContainerStatus = createAsyncThunk<
  InstagramContainer,
  { userId: string; containerId: string },
  { rejectValue: string }
>('instagramPosts/checkContainerStatus', async ({ userId, containerId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(
      INSTAGRAM_API.POSTS.CONTAINER_STATUS(userId, containerId),
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to check Instagram container status');
  }
});

/**
 * Upload Instagram video
 */
export const uploadInstagramVideo = createAsyncThunk<
  { message: string },
  { userId: string; containerId: string; payload: InstagramVideoUploadPayload },
  { rejectValue: string }
>('instagramPosts/uploadVideo', async ({ userId, containerId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.POSTS.UPLOAD_VIDEO(userId, containerId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to upload Instagram video');
  }
});

/**
 * Publish Instagram media
 */
export const publishInstagramMedia = createAsyncThunk<
  InstagramMedia,
  { userId: string; containerId: string },
  { rejectValue: string }
>('instagramPosts/publishMedia', async ({ userId, containerId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.POSTS.PUBLISH(userId, containerId)
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to publish Instagram media');
  }
});

/**
 * Publish Instagram image post
 */
export const publishInstagramImagePost = createAsyncThunk<
  InstagramMedia,
  { userId: string; payload: InstagramMediaCreatePayload },
  { rejectValue: string }
>('instagramPosts/publishImagePost', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.POSTS.IMAGE(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to publish Instagram image post');
  }
});

/**
 * Publish Instagram video post
 */
export const publishInstagramVideoPost = createAsyncThunk<
  InstagramMedia,
  { userId: string; payload: InstagramMediaCreatePayload },
  { rejectValue: string }
>('instagramPosts/publishVideoPost', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.POSTS.VIDEO(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to publish Instagram video post');
  }
});

/**
 * Publish Instagram Reels post
 */
export const publishInstagramReelsPost = createAsyncThunk<
  InstagramMedia,
  { userId: string; payload: InstagramMediaCreatePayload },
  { rejectValue: string }
>('instagramPosts/publishReelsPost', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.POSTS.REELS(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to publish Instagram Reels post');
  }
});

/**
 * Publish Instagram carousel post
 */
export const publishInstagramCarouselPost = createAsyncThunk<
  InstagramMedia,
  { userId: string; payload: InstagramCarouselPayload },
  { rejectValue: string }
>('instagramPosts/publishCarouselPost', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.POSTS.CAROUSEL(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to publish Instagram carousel post');
  }
});

/**
 * Batch publish Instagram posts
 */
export const batchPublishInstagramPosts = createAsyncThunk<
  BatchPublishResponse,
  { userId: string; payload: InstagramBatchPublishPayload },
  { rejectValue: string }
>('instagramPosts/batchPublish', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.POSTS.BATCH(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to batch publish Instagram posts');
  }
});

/**
 * Get Instagram publishing rate limit
 */
export const getInstagramPublishingLimit = createAsyncThunk<
  {
    current_usage: number;
    limit: number;
    remaining: number;
    reset_time: string;
  },
  { userId: string },
  { rejectValue: string }
>('instagramPosts/getPublishingLimit', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(
      INSTAGRAM_API.POSTS.RATE_LIMIT(userId),
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to get Instagram publishing limit');
  }
});

/**
 * Get Instagram media details
 */
export const getInstagramMediaDetails = createAsyncThunk<
  InstagramMedia,
  { userId: string; mediaId: string },
  { rejectValue: string }
>('instagramPosts/getMediaDetails', async ({ userId, mediaId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(
      INSTAGRAM_API.POSTS.MEDIA_DETAILS(userId, mediaId),
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram media details');
  }
});

/**
 * Get all Instagram user media
 */
export const getUserInstagramMedia = createAsyncThunk<
  MediaResponse,
  { 
    userId: string; 
    filters?: InstagramMediaFilters;
    limit?: number;
    offset?: number;
    cursor?: string;
  },
  { rejectValue: string }
>('instagramPosts/getUserMedia', async ({ userId, filters, limit, offset, cursor }, { rejectWithValue }) => {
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
      INSTAGRAM_API.POSTS.USER_MEDIA(userId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    
    return {
      media: response.data.data.media || response.data.data,
      pagination: response.data.data.pagination || {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      },
      totalCount: response.data.data.totalCount || response.data.data.length || 0,
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram user media');
  }
});

/**
 * Get Instagram media with advanced filtering
 */
export const getFilteredInstagramMedia = createAsyncThunk<
  MediaResponse,
  { 
    userId: string; 
    filters: InstagramMediaFilters;
    sortBy?: 'date' | 'engagement' | 'likes' | 'comments';
    sortOrder?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
  },
  { rejectValue: string }
>('instagramPosts/getFilteredMedia', async ({ userId, filters, sortBy, sortOrder, limit, offset }, { rejectWithValue }) => {
  try {
    const params: any = {
      ...filters,
      sortBy: sortBy || 'date',
      sortOrder: sortOrder || 'desc',
    };
    if (limit) params.limit = limit;
    if (offset) params.offset = offset;

    const response = await axiosInstance.get(
      INSTAGRAM_API.POSTS.USER_MEDIA(userId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    
    return {
      media: response.data.data.media || response.data.data,
      pagination: response.data.data.pagination || {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      },
      totalCount: response.data.data.totalCount || response.data.data.length || 0,
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch filtered Instagram media');
  }
});

/**
 * Get Instagram media analytics
 */
export const getInstagramMediaAnalytics = createAsyncThunk<
  any,
  { userId: string; mediaId: string; period?: string },
  { rejectValue: string }
>('instagramPosts/getMediaAnalytics', async ({ userId, mediaId, period }, { rejectWithValue }) => {
  try {
    const params = period ? { period } : {};
    const response = await axiosInstance.get(
      INSTAGRAM_API.POSTS.MEDIA_DETAILS(userId, mediaId),
      { 
        params: { ...params, include_analytics: true },
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data.analytics;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram media analytics');
  }
});

/**
 * Get Instagram media insights
 */
export const getInstagramMediaInsights = createAsyncThunk<
  any,
  { userId: string; mediaId: string; metrics?: string[] },
  { rejectValue: string }
>('instagramPosts/getMediaInsights', async ({ userId, mediaId, metrics }, { rejectWithValue }) => {
  try {
    const params = metrics ? { metrics: metrics.join(',') } : {};
    const response = await axiosInstance.get(
      INSTAGRAM_API.POSTS.MEDIA_DETAILS(userId, mediaId),
      { 
        params: { ...params, include_insights: true },
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data.insights;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram media insights');
  }
});

/**
 * Search Instagram media
 */
export const searchInstagramMedia = createAsyncThunk<
  MediaResponse,
  { 
    userId: string; 
    query: string;
    limit?: number;
    offset?: number;
  },
  { rejectValue: string }
>('instagramPosts/searchMedia', async ({ userId, query, limit, offset }, { rejectWithValue }) => {
  try {
    const params: any = { query };
    if (limit) params.limit = limit;
    if (offset) params.offset = offset;

    const response = await axiosInstance.get(
      INSTAGRAM_API.POSTS.USER_MEDIA(userId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    
    return {
      media: response.data.data.media || response.data.data,
      pagination: response.data.data.pagination || {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      },
      totalCount: response.data.data.totalCount || response.data.data.length || 0,
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to search Instagram media');
  }
});
