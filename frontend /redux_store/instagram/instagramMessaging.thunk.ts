import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../lib/axiosInstance';
import { INSTAGRAM_API } from '../../lib/apiRoutes';
import {
  InstagramMessage,
  InstagramConversation,
  InstagramUserProfile,
  InstagramIceBreakerSetup,
  InstagramAutomatedFlow,
  InstagramMessagingInsights,
  InstagramConversationAnalytics,
  InstagramTextMessagePayload,
  InstagramMediaMessagePayload,
  InstagramQuickReplyPayload,
  InstagramIceBreakerPayload,
  InstagramBulkMessagePayload,
  InstagramMessageFilters,
} from '../../lib/types/instagram.types';

import type { AxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}

interface ConversationsResponse {
  conversations: InstagramConversation[];
  pagination: {
    hasNext: boolean;
    hasPrevious: boolean;
    nextCursor: string | null;
    previousCursor: string | null;
  };
  totalCount: number;
}

interface MessagesResponse {
  messages: InstagramMessage[];
  pagination: {
    hasNext: boolean;
    hasPrevious: boolean;
    nextCursor: string | null;
    previousCursor: string | null;
  };
  totalCount: number;
}

interface BulkMessagesResponse {
  total_messages: number;
  successful_messages: number;
  failed_messages: number;
  results: Array<{
    index: number;
    success: boolean;
    result?: InstagramMessage;
    error?: string;
  }>;
  errors: Array<{
    index: number;
    error: string;
    message_data: any;
  }>;
}

// ====================== INSTAGRAM MESSAGING THUNKS =============

/**
 * Send Instagram text message
 */
export const sendInstagramTextMessage = createAsyncThunk<
  InstagramMessage,
  { userId: string; payload: InstagramTextMessagePayload },
  { rejectValue: string }
>('instagramMessaging/sendTextMessage', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.MESSAGING.SEND_TEXT(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to send Instagram text message');
  }
});

/**
 * Send Instagram media message
 */
export const sendInstagramMediaMessage = createAsyncThunk<
  InstagramMessage,
  { userId: string; payload: InstagramMediaMessagePayload },
  { rejectValue: string }
>('instagramMessaging/sendMediaMessage', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.MESSAGING.SEND_MEDIA(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to send Instagram media message');
  }
});

/**
 * Send Instagram quick reply message
 */
export const sendInstagramQuickReplyMessage = createAsyncThunk<
  InstagramMessage,
  { userId: string; payload: InstagramQuickReplyPayload },
  { rejectValue: string }
>('instagramMessaging/sendQuickReplyMessage', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.MESSAGING.SEND_QUICK_REPLY(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to send Instagram quick reply message');
  }
});

/**
 * Send Instagram ice breaker message
 */
export const sendInstagramIceBreakerMessage = createAsyncThunk<
  InstagramMessage,
  { userId: string; payload: InstagramIceBreakerPayload },
  { rejectValue: string }
>('instagramMessaging/sendIceBreakerMessage', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.MESSAGING.SEND_ICE_BREAKER(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to send Instagram ice breaker message');
  }
});

/**
 * Send Instagram bulk messages
 */
export const sendInstagramBulkMessages = createAsyncThunk<
  BulkMessagesResponse,
  { userId: string; payload: InstagramBulkMessagePayload },
  { rejectValue: string }
>('instagramMessaging/sendBulkMessages', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.MESSAGING.SEND_BULK(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to send Instagram bulk messages');
  }
});

/**
 * Get Instagram conversations
 */
export const getInstagramConversations = createAsyncThunk<
  ConversationsResponse,
  { 
    userId: string; 
    filters?: InstagramMessageFilters;
    limit?: number;
    offset?: number;
    cursor?: string;
  },
  { rejectValue: string }
>('instagramMessaging/getConversations', async ({ userId, filters, limit, offset, cursor }, { rejectWithValue }) => {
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
      INSTAGRAM_API.MESSAGING.CONVERSATIONS(userId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    
    return {
      conversations: response.data.data.conversations || response.data.data,
      pagination: response.data.data.pagination || {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      },
      totalCount: response.data.data.totalCount || response.data.data.length || 0,
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram conversations');
  }
});

/**
 * Get Instagram conversation messages
 */
export const getInstagramConversationMessages = createAsyncThunk<
  MessagesResponse,
  { 
    userId: string; 
    conversationId: string; 
    filters?: InstagramMessageFilters;
    limit?: number;
    offset?: number;
    cursor?: string;
  },
  { rejectValue: string }
>('instagramMessaging/getConversationMessages', async ({ userId, conversationId, filters, limit, offset, cursor }, { rejectWithValue }) => {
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
      INSTAGRAM_API.MESSAGING.CONVERSATION_MESSAGES(userId, conversationId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    
    return {
      messages: response.data.data.messages || response.data.data,
      pagination: response.data.data.pagination || {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      },
      totalCount: response.data.data.totalCount || response.data.data.length || 0,
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram conversation messages');
  }
});

/**
 * Mark Instagram conversation as read
 */
export const markInstagramConversationAsRead = createAsyncThunk<
  string,
  { userId: string; conversationId: string },
  { rejectValue: string }
>('instagramMessaging/markConversationAsRead', async ({ userId, conversationId }, { rejectWithValue }) => {
  try {
    await axiosInstance.post(INSTAGRAM_API.MESSAGING.MARK_READ(userId, conversationId));
    return conversationId;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to mark Instagram conversation as read');
  }
});

/**
 * Get Instagram user profile
 */
export const getInstagramUserProfile = createAsyncThunk<
  InstagramUserProfile,
  { userId: string; igUserId: string },
  { rejectValue: string }
>('instagramMessaging/getUserProfile', async ({ userId, igUserId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(
      INSTAGRAM_API.MESSAGING.USER_PROFILE(userId, igUserId),
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram user profile');
  }
});

/**
 * Setup Instagram ice breakers
 */
export const setupInstagramIceBreakers = createAsyncThunk<
  InstagramIceBreakerSetup,
  { userId: string; payload: InstagramIceBreakerSetup },
  { rejectValue: string }
>('instagramMessaging/setupIceBreakers', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.MESSAGING.ICE_BREAKERS_SETUP(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to setup Instagram ice breakers');
  }
});

/**
 * Create Instagram automated flow
 */
export const createInstagramAutomatedFlow = createAsyncThunk<
  InstagramAutomatedFlow,
  { userId: string; payload: any },
  { rejectValue: string }
>('instagramMessaging/createAutomatedFlow', async ({ userId, payload }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.MESSAGING.AUTOMATION_FLOWS(userId),
      payload
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create Instagram automated flow');
  }
});

/**
 * Get Instagram messaging insights
 */
export const getInstagramMessagingInsights = createAsyncThunk<
  InstagramMessagingInsights,
  { 
    userId: string; 
    period?: string;
    since?: string;
    until?: string;
  },
  { rejectValue: string }
>('instagramMessaging/getMessagingInsights', async ({ userId, period, since, until }, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (period) params.period = period;
    if (since) params.since = since;
    if (until) params.until = until;

    const response = await axiosInstance.get(
      INSTAGRAM_API.MESSAGING.INSIGHTS(userId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram messaging insights');
  }
});

/**
 * Get Instagram conversation statistics
 */
export const getInstagramConversationStats = createAsyncThunk<
  {
    total_conversations: number;
    unread_conversations: number;
    total_unread_messages: number;
    recent_conversations: number;
  },
  { userId: string },
  { rejectValue: string }
>('instagramMessaging/getConversationStats', async ({ userId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(
      INSTAGRAM_API.MESSAGING.STATS(userId),
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram conversation stats');
  }
});

/**
 * Get Instagram message
 */
export const getInstagramMessage = createAsyncThunk<
  InstagramMessage,
  { userId: string; messageId: string },
  { rejectValue: string }
>('instagramMessaging/getMessage', async ({ userId, messageId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(
      INSTAGRAM_API.MESSAGING.GET_MESSAGE(userId, messageId),
      { suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram message');
  }
});

/**
 * Update Instagram message status
 */
export const updateInstagramMessageStatus = createAsyncThunk<
  { messageId: string; status: string },
  { userId: string; messageId: string; status: string },
  { rejectValue: string }
>('instagramMessaging/updateMessageStatus', async ({ userId, messageId, status }, { rejectWithValue }) => {
  try {
    await axiosInstance.put(
      INSTAGRAM_API.MESSAGING.UPDATE_MESSAGE_STATUS(userId, messageId),
      { status }
    );
    return { messageId, status };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to update Instagram message status');
  }
});

/**
 * Delete Instagram message
 */
export const deleteInstagramMessage = createAsyncThunk<
  string,
  { userId: string; messageId: string },
  { rejectValue: string }
>('instagramMessaging/deleteMessage', async ({ userId, messageId }, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(INSTAGRAM_API.MESSAGING.DELETE_MESSAGE(userId, messageId));
    return messageId;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to delete Instagram message');
  }
});

/**
 * Archive Instagram conversation
 */
export const archiveInstagramConversation = createAsyncThunk<
  string,
  { userId: string; conversationId: string },
  { rejectValue: string }
>('instagramMessaging/archiveConversation', async ({ userId, conversationId }, { rejectWithValue }) => {
  try {
    await axiosInstance.post(INSTAGRAM_API.MESSAGING.ARCHIVE_CONVERSATION(userId, conversationId));
    return conversationId;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to archive Instagram conversation');
  }
});

/**
 * Get Instagram conversation analytics
 */
export const getInstagramConversationAnalytics = createAsyncThunk<
  InstagramConversationAnalytics,
  { 
    userId: string; 
    conversationId: string; 
    period?: string;
    since?: string;
    until?: string;
  },
  { rejectValue: string }
>('instagramMessaging/getConversationAnalytics', async ({ userId, conversationId, period, since, until }, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (period) params.period = period;
    if (since) params.since = since;
    if (until) params.until = until;

    const response = await axiosInstance.get(
      INSTAGRAM_API.MESSAGING.CONVERSATION_ANALYTICS(userId, conversationId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch Instagram conversation analytics');
  }
});

/**
 * Bulk mark Instagram conversations as read
 */
export const bulkMarkInstagramConversationsRead = createAsyncThunk<
  string[],
  { userId: string; conversationIds: string[] },
  { rejectValue: string }
>('instagramMessaging/bulkMarkConversationsRead', async ({ userId, conversationIds }, { rejectWithValue }) => {
  try {
    await axiosInstance.post(
      INSTAGRAM_API.MESSAGING.BULK_READ(userId),
      { conversation_ids: conversationIds }
    );
    return conversationIds;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to bulk mark Instagram conversations as read');
  }
});

/**
 * Search Instagram messages
 */
export const searchInstagramMessages = createAsyncThunk<
  MessagesResponse,
  { 
    userId: string; 
    query: string;
    limit?: number;
    conversation_id?: string;
    date_from?: string;
    date_to?: string;
  },
  { rejectValue: string }
>('instagramMessaging/searchMessages', async ({ userId, query, limit, conversation_id, date_from, date_to }, { rejectWithValue }) => {
  try {
    const params: any = { query };
    if (limit) params.limit = limit;
    if (conversation_id) params.conversation_id = conversation_id;
    if (date_from) params.date_from = date_from;
    if (date_to) params.date_to = date_to;

    const response = await axiosInstance.get(
      INSTAGRAM_API.MESSAGING.SEARCH(userId),
      { params, suppressToast: true } as CustomAxiosRequestConfig
    );
    
    return {
      messages: response.data.data.messages || response.data.data,
      pagination: response.data.data.pagination || {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      },
      totalCount: response.data.data.totalCount || response.data.data.length || 0,
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to search Instagram messages');
  }
});

/**
 * Handle Instagram messaging webhook
 */
export const handleInstagramMessagingWebhook = createAsyncThunk<
  any,
  any,
  { rejectValue: string }
>('instagramMessaging/handleWebhook', async (webhookData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(
      INSTAGRAM_API.MESSAGING.WEBHOOK,
      webhookData
    );
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to handle Instagram messaging webhook');
  }
});
