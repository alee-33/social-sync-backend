import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../lib/axiosInstance';
import { INSTAGRAM_API } from '../../lib/apiRoutes';
import {
  InstagramComment,
  InstagramCommentCreatePayload,
  InstagramCommentReplyPayload,
  InstagramPrivateReplyPayload,
  InstagramCommentBulkModeratePayload,
  InstagramCommentSearchParams,
  InstagramCommentAnalytics,
  InstagramCommentFilters,
} from '../../lib/types/instagram.types';

import type { AxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}

interface CommentsResponse {
  comments: InstagramComment[];
  pagination: {
    hasNext: boolean;
    hasPrevious: boolean;
    nextCursor: string | null;
    previousCursor: string | null;
  };
  totalCount: number;
}

interface BulkModerateResponse {
  total_operations: number;
  successful_operations: number;
  failed_operations: number;
  results: Array<{
    comment_id: string;
    action: string;
    success: boolean;
    error?: string;
  }>;
  errors: Array<{
    comment_id: string;
    action: string;
    error: string;
  }>;
}

// ====================== INSTAGRAM COMMENTS THUNKS =============

/**
 * Get Instagram media comments
 */
export const getInstagramMediaComments = createAsyncThunk<
  CommentsResponse,
  { 
    userId: string; 
    mediaId: string; 
    filters?: InstagramCommentFilters;
    limit?: number;
    offset?: number;
    cursor?: string;
  },
  { rejectValue: string }
>('instagramComments/getMediaComments', async ({ userId, mediaId, filters, limit, offset, cursor }, { rejectWithValue }) => {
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
      INSTAGRAM_API.COMMENTS.GET_MEDIA_COMMENTS(userId, mediaId),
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
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram comments');
  }
});

/**
 * Get Instagram comment
 */
export const getInstagramComment = createAsyncThunk<
  InstagramComment,
  { userId: string; commentId: string },
  { rejectValue: string }
>('instagramComments/getComment', async ({ userId, commentId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(
      INSTAGRAM_API.COMMENTS.GET_COMMENT(userId, commentId),
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram comment');
  }
});

/**
 * Get Instagram comment replies
 */
export const getInstagramCommentReplies = createAsyncThunk<
  { commentId: string; replies: InstagramComment[]; pagination: any },
  { userId: string; commentId: string; limit?: number; offset?: number },
  { rejectValue: string }
>('instagramComments/getCommentReplies', async ({ userId, commentId, limit, offset }, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (limit) params.limit = limit;
    if (offset) params.offset = offset;

    const response = await axiosInstance.get(
      INSTAGRAM_API.COMMENTS.GET_REPLIES(userId, commentId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    
    return {
      commentId,
      replies: response.data.data.replies || response.data.data,
      pagination: response.data.data.pagination || {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      },
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram comment replies');
  }
});

/**
 * Reply to Instagram comment
 */
export const replyToInstagramComment = createAsyncThunk<
  { commentId: string; reply: InstagramComment },
  { userId: string; commentId: string; payload: InstagramCommentReplyPayload },
  { rejectValue: string }
>('instagramComments/replyToComment', async ({ userId, commentId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.COMMENTS.REPLY(userId, commentId),
      payload
    );
    return { commentId, reply: response.data.data };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to reply to Instagram comment');
  }
});

/**
 * Send Instagram private reply
 */
export const sendInstagramPrivateReply = createAsyncThunk<
  { message: string },
  { userId: string; commentId: string; payload: InstagramPrivateReplyPayload },
  { rejectValue: string }
>('instagramComments/sendPrivateReply', async ({ userId, commentId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.COMMENTS.PRIVATE_REPLY(userId, commentId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to send Instagram private reply');
  }
});

/**
 * Hide Instagram comment
 */
export const hideInstagramComment = createAsyncThunk<
  string,
  { userId: string; commentId: string },
  { rejectValue: string }
>('instagramComments/hideComment', async ({ userId, commentId }, { rejectWithValue }) => {
  try {
    await axiosInstance.post(INSTAGRAM_API.COMMENTS.HIDE(userId, commentId));
    return commentId;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to hide Instagram comment');
  }
});

/**
 * Unhide Instagram comment
 */
export const unhideInstagramComment = createAsyncThunk<
  string,
  { userId: string; commentId: string },
  { rejectValue: string }
>('instagramComments/unhideComment', async ({ userId, commentId }, { rejectWithValue }) => {
  try {
    await axiosInstance.post(INSTAGRAM_API.COMMENTS.UNHIDE(userId, commentId));
    return commentId;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to unhide Instagram comment');
  }
});

/**
 * Toggle Instagram comment visibility
 */
export const toggleInstagramCommentVisibility = createAsyncThunk<
  { commentId: string; hidden: boolean },
  { userId: string; commentId: string },
  { rejectValue: string }
>('instagramComments/toggleCommentVisibility', async ({ userId, commentId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.COMMENTS.TOGGLE_VISIBILITY(userId, commentId)
    );
    return { commentId, hidden: response.data.data.hidden };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to toggle Instagram comment visibility');
  }
});

/**
 * Delete Instagram comment
 */
export const deleteInstagramComment = createAsyncThunk<
  string,
  { userId: string; commentId: string },
  { rejectValue: string }
>('instagramComments/deleteComment', async ({ userId, commentId }, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(INSTAGRAM_API.COMMENTS.DELETE(userId, commentId));
    return commentId;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to delete Instagram comment');
  }
});

/**
 * Enable Instagram media comments
 */
export const enableInstagramMediaComments = createAsyncThunk<
  { message: string },
  { userId: string; mediaId: string },
  { rejectValue: string }
>('instagramComments/enableMediaComments', async ({ userId, mediaId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.COMMENTS.ENABLE_MEDIA_COMMENTS(userId, mediaId)
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to enable Instagram media comments');
  }
});

/**
 * Disable Instagram media comments
 */
export const disableInstagramMediaComments = createAsyncThunk<
  { message: string },
  { userId: string; mediaId: string },
  { rejectValue: string }
>('instagramComments/disableMediaComments', async ({ userId, mediaId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.COMMENTS.DISABLE_MEDIA_COMMENTS(userId, mediaId)
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to disable Instagram media comments');
  }
});

/**
 * Get Instagram comment analytics
 */
export const getInstagramCommentAnalytics = createAsyncThunk<
  InstagramCommentAnalytics,
  { 
    userId: string; 
    mediaId: string; 
    period?: string;
    since?: string;
    until?: string;
  },
  { rejectValue: string }
>('instagramComments/getCommentAnalytics', async ({ userId, mediaId, period, since, until }, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (period) params.period = period;
    if (since) params.since = since;
    if (until) params.until = until;

    const response = await axiosInstance.get(
      INSTAGRAM_API.COMMENTS.ANALYTICS(userId, mediaId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram comment analytics');
  }
});

/**
 * Search Instagram comments
 */
export const searchInstagramComments = createAsyncThunk<
  CommentsResponse,
  { 
    userId: string; 
    mediaId: string; 
    params: InstagramCommentSearchParams;
  },
  { rejectValue: string }
>('instagramComments/searchComments', async ({ userId, mediaId, params }, { rejectWithValue }) => {
  try {
    const queryParams: any = { ...params };
    if (params.limit) queryParams.limit = params.limit;
    if (params.offset) queryParams.offset = params.offset;

    const response = await axiosInstance.get(
      INSTAGRAM_API.COMMENTS.SEARCH(userId, mediaId),
      { params: queryParams, suppressToast: true } as CustomAxiosRequestConfig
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
    return rejectWithValue(err.response?.data?.error || 'Failed to search Instagram comments');
  }
});

/**
 * Bulk moderate Instagram comments
 */
export const bulkModerateInstagramComments = createAsyncThunk<
  BulkModerateResponse,
  { userId: string; payload: InstagramCommentBulkModeratePayload },
  { rejectValue: string }
>('instagramComments/bulkModerateComments', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.COMMENTS.BULK_MODERATE(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to bulk moderate Instagram comments');
  }
});

/**
 * Get Instagram moderation summary
 */
export const getInstagramModerationSummary = createAsyncThunk<
  {
    total_comments: number;
    visible_comments: number;
    hidden_comments: number;
    deleted_comments: number;
    pending_moderation: number;
    spam_comments: number;
    inappropriate_comments: number;
  },
  { 
    userId: string; 
    mediaId: string; 
    period?: string;
  },
  { rejectValue: string }
>('instagramComments/getModerationSummary', async ({ userId, mediaId, period }, { rejectWithValue }) => {
  try {
    const params = period ? { period } : {};
    const response = await axiosInstance.get(
      INSTAGRAM_API.COMMENTS.MODERATION_SUMMARY(userId, mediaId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram moderation summary');
  }
});

/**
 * Handle Instagram comment webhook
 */
export const handleInstagramCommentWebhook = createAsyncThunk<
  any,
  any,
  { rejectValue: string }
>('instagramComments/handleWebhook', async (webhookData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.COMMENTS.WEBHOOK,
      webhookData
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to handle Instagram comment webhook');
  }
});

/**
 * Get Instagram comments with advanced filtering
 */
export const getFilteredInstagramComments = createAsyncThunk<
  CommentsResponse,
  { 
    userId: string; 
    mediaId: string; 
    filters: InstagramCommentFilters;
    sortBy?: 'date' | 'likes' | 'replies';
    sortOrder?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
  },
  { rejectValue: string }
>('instagramComments/getFilteredComments', async ({ userId, mediaId, filters, sortBy, sortOrder, limit, offset }, { rejectWithValue }) => {
  try {
    const params: any = {
      ...filters,
      sortBy: sortBy || 'date',
      sortOrder: sortOrder || 'desc',
    };
    if (limit) params.limit = limit;
    if (offset) params.offset = offset;

    const response = await axiosInstance.get(
      INSTAGRAM_API.COMMENTS.GET_MEDIA_COMMENTS(userId, mediaId),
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
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch filtered Instagram comments');
  }
});

/**
 * Get Instagram comment insights
 */
export const getInstagramCommentInsights = createAsyncThunk<
  any,
  { 
    userId: string; 
    mediaId: string; 
    metrics?: string[];
    period?: string;
  },
  { rejectValue: string }
>('instagramComments/getCommentInsights', async ({ userId, mediaId, metrics, period }, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (metrics) params.metrics = metrics.join(',');
    if (period) params.period = period;

    const response = await axiosInstance.get(
      INSTAGRAM_API.COMMENTS.ANALYTICS(userId, mediaId),
      { 
        params: { ...params, include_insights: true },
        suppressToast: true 
      } as CustomAxiosRequestConfig
    );
    return response.data.data.insights;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram comment insights');
  }
});
