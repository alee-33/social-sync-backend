import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../lib/axiosInstance';
import { FACEBOOK_API } from '../../lib/apiRoutes';
import {
  FacebookComment,
  FacebookCommentCreatePayload,
  FacebookCommentReplyPayload,
  FacebookCommentGeneratePayload,
  FacebookCommentGenerateResponse,
  FacebookCommentFilters,
} from '../../lib/types/facebook.types';

import type { AxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}

interface CommentsResponse {
  comments: FacebookComment[];
  pagination: {
    hasNext: boolean;
    hasPrevious: boolean;
    nextCursor: string | null;
    previousCursor: string | null;
  };
  totalCount: number;
}

// ====================== FACEBOOK COMMENTS THUNKS ===============

/**
 * Get all comments for a Facebook post
 */
export const getPostFacebookComments = createAsyncThunk<
  CommentsResponse,
  { 
    userId: string; 
    postId: string; 
    filters?: FacebookCommentFilters;
    limit?: number;
    offset?: number;
    cursor?: string;
  },
  { rejectValue: string }
>('facebookComments/getPostComments', async ({ userId, postId, filters, limit, offset, cursor }, { rejectWithValue }) => {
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
      FACEBOOK_API.COMMENTS.GET_POST_COMMENTS(userId, postId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    
    return {
      comments: response.data.data.comments || response.data.data,
      pagination: response.data.data.pagination || {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      },
      totalCount: response.data.data.totalCount || response.data.data.length || 0,
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook comments');
  }
});

/**
 * Create a new Facebook comment
 */
export const createFacebookComment = createAsyncThunk<
  FacebookComment,
  { userId: string; postId: string; payload: FacebookCommentCreatePayload },
  { rejectValue: string }
>('facebookComments/createComment', async ({ userId, postId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      FACEBOOK_API.COMMENTS.CREATE(userId, postId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create Facebook comment');
  }
});

/**
 * Generate a Facebook comment using AI
 */
export const generateFacebookComment = createAsyncThunk<
  FacebookComment,
  { userId: string; postId: string; payload: FacebookCommentGeneratePayload },
  { rejectValue: string }
>('facebookComments/generateComment', async ({ userId, postId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      FACEBOOK_API.COMMENTS.GENERATE(userId, postId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to generate Facebook comment');
  }
});

/**
 * Get a specific Facebook comment
 */
export const getFacebookComment = createAsyncThunk<
  FacebookComment,
  { userId: string; commentId: string },
  { rejectValue: string }
>('facebookComments/getComment', async ({ userId, commentId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(
      FACEBOOK_API.COMMENTS.GET_COMMENT(userId, commentId),
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook comment');
  }
});

/**
 * Delete a Facebook comment
 */
export const deleteFacebookComment = createAsyncThunk<
  string,
  { userId: string; commentId: string },
  { rejectValue: string }
>('facebookComments/deleteComment', async ({ userId, commentId }, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(FACEBOOK_API.COMMENTS.DELETE(userId, commentId));
    return commentId;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to delete Facebook comment');
  }
});

/**
 * Reply to a Facebook comment
 */
export const replyToFacebookComment = createAsyncThunk<
  { commentId: string; reply: FacebookComment },
  { userId: string; commentId: string; payload: FacebookCommentReplyPayload },
  { rejectValue: string }
>('facebookComments/replyToComment', async ({ userId, commentId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      FACEBOOK_API.COMMENTS.REPLY(userId, commentId),
      payload
    );
    return { commentId, reply: response.data.data };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to reply to Facebook comment');
  }
});

/**
 * Like a Facebook comment
 */
export const likeFacebookComment = createAsyncThunk<
  { commentId: string; userId: string },
  { userId: string; commentId: string },
  { rejectValue: string }
>('facebookComments/likeComment', async ({ userId, commentId }, { rejectWithValue }) => {
  try {
    await axiosInstance.post(FACEBOOK_API.COMMENTS.LIKE(userId, commentId));
    return { commentId, userId };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to like Facebook comment');
  }
});

/**
 * Unlike a Facebook comment
 */
export const unlikeFacebookComment = createAsyncThunk<
  { commentId: string; userId: string },
  { userId: string; commentId: string },
  { rejectValue: string }
>('facebookComments/unlikeComment', async ({ userId, commentId }, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(FACEBOOK_API.COMMENTS.UNLIKE(userId, commentId));
    return { commentId, userId };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to unlike Facebook comment');
  }
});

/**
 * Generate Facebook comment content using AI
 */
export const generateFacebookCommentContent = createAsyncThunk<
  FacebookCommentGenerateResponse,
  FacebookCommentGeneratePayload,
  { rejectValue: string }
>('facebookComments/generateContent', async (payload, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      FACEBOOK_API.COMMENTS.GENERATE_CONTENT,
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to generate Facebook comment content');
  }
});

/**
 * Get Facebook comments with advanced filtering
 */
export const getFilteredFacebookComments = createAsyncThunk<
  CommentsResponse,
  { 
    userId: string; 
    postId: string; 
    filters: FacebookCommentFilters;
    sortBy?: 'date' | 'likes' | 'replies';
    sortOrder?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
  },
  { rejectValue: string }
>('facebookComments/getFilteredComments', async ({ userId, postId, filters, sortBy, sortOrder, limit, offset }, { rejectWithValue }) => {
  try {
    const params: any = {
      ...filters,
      sortBy: sortBy || 'date',
      sortOrder: sortOrder || 'desc',
    };
    if (limit) params.limit = limit;
    if (offset) params.offset = offset;

    const response = await axiosInstance.get(
      FACEBOOK_API.COMMENTS.GET_POST_COMMENTS(userId, postId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    
    return {
      comments: response.data.data.comments || response.data.data,
      pagination: response.data.data.pagination || {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      },
      totalCount: response.data.data.totalCount || response.data.data.length || 0,
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch filtered Facebook comments');
  }
});

/**
 * Search Facebook comments
 */
export const searchFacebookComments = createAsyncThunk<
  CommentsResponse,
  { 
    userId: string; 
    postId: string; 
    query: string;
    limit?: number;
    offset?: number;
  },
  { rejectValue: string }
>('facebookComments/searchComments', async ({ userId, postId, query, limit, offset }, { rejectWithValue }) => {
  try {
    const params: any = { query };
    if (limit) params.limit = limit;
    if (offset) params.offset = offset;

    const response = await axiosInstance.get(
      FACEBOOK_API.COMMENTS.GET_POST_COMMENTS(userId, postId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    
    return {
      comments: response.data.data.comments || response.data.data,
      pagination: response.data.data.pagination || {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      },
      totalCount: response.data.data.totalCount || response.data.data.length || 0,
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to search Facebook comments');
  }
});

/**
 * Bulk delete Facebook comments
 */
export const bulkDeleteFacebookComments = createAsyncThunk<
  string[],
  { userId: string; commentIds: string[] },
  { rejectValue: string }
>('facebookComments/bulkDelete', async ({ userId, commentIds }, { rejectWithValue }) => {
  try {
    const deletePromises = commentIds.map(commentId =>
      axiosInstance.delete(FACEBOOK_API.COMMENTS.DELETE(userId, commentId))
    );
    
    await Promise.all(deletePromises);
    return commentIds;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to bulk delete Facebook comments');
  }
});

/**
 * Get Facebook comment analytics
 */
export const getFacebookCommentAnalytics = createAsyncThunk<
  any,
  { userId: string; postId: string; period?: string },
  { rejectValue: string }
>('facebookComments/getCommentAnalytics', async ({ userId, postId, period }, { rejectWithValue }) => {
  try {
    const params = period ? { period } : {};
    const response = await axiosInstance.get(
      FACEBOOK_API.COMMENTS.GET_POST_COMMENTS(userId, postId),
      { 
        params: { ...params, include_analytics: true },
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data.analytics;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook comment analytics');
  }
});

/**
 * Get Facebook comment insights
 */
export const getFacebookCommentInsights = createAsyncThunk<
  any,
  { userId: string; postId: string; metrics?: string[] },
  { rejectValue: string }
>('facebookComments/getCommentInsights', async ({ userId, postId, metrics }, { rejectWithValue }) => {
  try {
    const params = metrics ? { metrics: metrics.join(',') } : {};
    const response = await axiosInstance.get(
      FACEBOOK_API.COMMENTS.GET_POST_COMMENTS(userId, postId),
      { 
        params: { ...params, include_insights: true },
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data.insights;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Facebook comment insights');
  }
});
