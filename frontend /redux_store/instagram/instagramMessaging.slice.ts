import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  sendInstagramTextMessage,
  sendInstagramMediaMessage,
  sendInstagramQuickReplyMessage,
  sendInstagramIceBreakerMessage,
  sendInstagramBulkMessages,
  getInstagramConversations,
  getInstagramConversationMessages,
  markInstagramConversationAsRead,
  getInstagramUserProfile,
  setupInstagramIceBreakers,
  createInstagramAutomatedFlow,
  getInstagramMessagingInsights,
  getInstagramConversationStats,
  getInstagramMessage,
  updateInstagramMessageStatus,
  deleteInstagramMessage,
  archiveInstagramConversation,
  getInstagramConversationAnalytics,
  bulkMarkInstagramConversationsRead,
  searchInstagramMessages,
  handleInstagramMessagingWebhook,
} from './instagramMessaging.thunk';
import {
  InstagramMessage,
  InstagramConversation,
  InstagramUserProfile,
  InstagramIceBreakerSetup,
  InstagramAutomatedFlow,
  InstagramMessagingInsights,
  InstagramConversationAnalytics,
  InstagramMessageFilters,
  InstagramLoadingState,
} from '../../lib/types/instagram.types';

interface InstagramMessagingState {
  conversations: InstagramConversation[];
  currentConversation: InstagramConversation | null;
  messages: InstagramMessage[];
  currentMessage: InstagramMessage | null;
  userProfiles: InstagramUserProfile[];
  iceBreakers: InstagramIceBreakerSetup | null;
  automatedFlows: InstagramAutomatedFlow[];
  insights: InstagramMessagingInsights | null;
  conversationAnalytics: InstagramConversationAnalytics | null;
  conversationStats: {
    total_conversations: number;
    unread_conversations: number;
    total_unread_messages: number;
    recent_conversations: number;
  } | null;
  filters: InstagramMessageFilters;
  pagination: {
    hasNext: boolean;
    hasPrevious: boolean;
    nextCursor: string | null;
    previousCursor: string | null;
  };
  loading: InstagramLoadingState;
  error: string | null;
  totalCount: number;
  lastFetch: string | null;
  currentConversationId: string | null;
}

const initialState: InstagramMessagingState = {
  conversations: [],
  currentConversation: null,
  messages: [],
  currentMessage: null,
  userProfiles: [],
  iceBreakers: null,
  automatedFlows: [],
  insights: null,
  conversationAnalytics: null,
  conversationStats: null,
  filters: {},
  pagination: {
    hasNext: false,
    hasPrevious: false,
    nextCursor: null,
    previousCursor: null,
  },
  loading: {
    auth: false,
    posts: false,
    messaging: false,
    comments: false,
    users: false,
    generate: false,
  },
  error: null,
  totalCount: 0,
  lastFetch: null,
  currentConversationId: null,
};

const instagramMessagingSlice = createSlice({
  name: 'instagramMessaging',
  initialState,
  reducers: {
    clearInstagramMessagingError: (state) => {
      state.error = null;
    },
    setCurrentConversation: (state, action: PayloadAction<InstagramConversation | null>) => {
      state.currentConversation = action.payload;
      state.currentConversationId = action.payload?.id || null;
    },
    setCurrentMessage: (state, action: PayloadAction<InstagramMessage | null>) => {
      state.currentMessage = action.payload;
    },
    setFilters: (state, action: PayloadAction<InstagramMessageFilters>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    updateConversationInList: (state, action: PayloadAction<InstagramConversation>) => {
      const index = state.conversations.findIndex(conv => conv.id === action.payload.id);
      if (index !== -1) {
        state.conversations[index] = action.payload;
      }
    },
    updateMessageInList: (state, action: PayloadAction<InstagramMessage>) => {
      const index = state.messages.findIndex(msg => msg.id === action.payload.id);
      if (index !== -1) {
        state.messages[index] = action.payload;
      }
    },
    addMessageToConversation: (state, action: PayloadAction<InstagramMessage>) => {
      state.messages.unshift(action.payload);
      state.totalCount += 1;
    },
    markConversationAsRead: (state, action: PayloadAction<string>) => {
      const conversation = state.conversations.find(conv => conv.id === action.payload);
      if (conversation) {
        conversation.unread_count = 0;
      }
    },
    updateConversationUnreadCount: (state, action: PayloadAction<{ conversationId: string; count: number }>) => {
      const conversation = state.conversations.find(conv => conv.id === action.payload.conversationId);
      if (conversation) {
        conversation.unread_count = action.payload.count;
      }
    },
    resetInstagramMessaging: (state) => {
      state.conversations = [];
      state.currentConversation = null;
      state.messages = [];
      state.currentMessage = null;
      state.userProfiles = [];
      state.iceBreakers = null;
      state.automatedFlows = [];
      state.insights = null;
      state.conversationAnalytics = null;
      state.conversationStats = null;
      state.filters = {};
      state.pagination = {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      };
      state.error = null;
      state.totalCount = 0;
      state.lastFetch = null;
      state.currentConversationId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Send Text Message
      .addCase(sendInstagramTextMessage.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(sendInstagramTextMessage.fulfilled, (state, action) => {
        state.loading.messaging = false;
        state.messages.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(sendInstagramTextMessage.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to send Instagram text message';
      })
      
      // Send Media Message
      .addCase(sendInstagramMediaMessage.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(sendInstagramMediaMessage.fulfilled, (state, action) => {
        state.loading.messaging = false;
        state.messages.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(sendInstagramMediaMessage.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to send Instagram media message';
      })
      
      // Send Quick Reply Message
      .addCase(sendInstagramQuickReplyMessage.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(sendInstagramQuickReplyMessage.fulfilled, (state, action) => {
        state.loading.messaging = false;
        state.messages.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(sendInstagramQuickReplyMessage.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to send Instagram quick reply message';
      })
      
      // Send Ice Breaker Message
      .addCase(sendInstagramIceBreakerMessage.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(sendInstagramIceBreakerMessage.fulfilled, (state, action) => {
        state.loading.messaging = false;
        state.messages.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(sendInstagramIceBreakerMessage.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to send Instagram ice breaker message';
      })
      
      // Send Bulk Messages
      .addCase(sendInstagramBulkMessages.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(sendInstagramBulkMessages.fulfilled, (state, action) => {
        state.loading.messaging = false;
        const { results } = action.payload;
        results.forEach(result => {
          if (result.success) {
            state.messages.unshift(result.result);
            state.totalCount += 1;
          }
        });
        state.error = null;
      })
      .addCase(sendInstagramBulkMessages.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to send Instagram bulk messages';
      })
      
      // Get Conversations
      .addCase(getInstagramConversations.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(getInstagramConversations.fulfilled, (state, action) => {
        state.loading.messaging = false;
        state.conversations = action.payload.conversations;
        state.pagination = action.payload.pagination;
        state.totalCount = action.payload.totalCount;
        state.lastFetch = new Date().toISOString();
        state.error = null;
      })
      .addCase(getInstagramConversations.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to fetch Instagram conversations';
      })
      
      // Get Conversation Messages
      .addCase(getInstagramConversationMessages.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(getInstagramConversationMessages.fulfilled, (state, action) => {
        state.loading.messaging = false;
        state.messages = action.payload.messages;
        state.pagination = action.payload.pagination;
        state.totalCount = action.payload.totalCount;
        state.error = null;
      })
      .addCase(getInstagramConversationMessages.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to fetch Instagram conversation messages';
      })
      
      // Mark Conversation as Read
      .addCase(markInstagramConversationAsRead.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(markInstagramConversationAsRead.fulfilled, (state, action) => {
        state.loading.messaging = false;
        const conversation = state.conversations.find(conv => conv.id === action.payload);
        if (conversation) {
          conversation.unread_count = 0;
        }
        state.error = null;
      })
      .addCase(markInstagramConversationAsRead.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to mark Instagram conversation as read';
      })
      
      // Get User Profile
      .addCase(getInstagramUserProfile.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(getInstagramUserProfile.fulfilled, (state, action) => {
        state.loading.messaging = false;
        const index = state.userProfiles.findIndex(profile => profile.id === action.payload.id);
        if (index !== -1) {
          state.userProfiles[index] = action.payload;
        } else {
          state.userProfiles.push(action.payload);
        }
        state.error = null;
      })
      .addCase(getInstagramUserProfile.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to fetch Instagram user profile';
      })
      
      // Setup Ice Breakers
      .addCase(setupInstagramIceBreakers.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(setupInstagramIceBreakers.fulfilled, (state, action) => {
        state.loading.messaging = false;
        state.iceBreakers = action.payload;
        state.error = null;
      })
      .addCase(setupInstagramIceBreakers.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to setup Instagram ice breakers';
      })
      
      // Create Automated Flow
      .addCase(createInstagramAutomatedFlow.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(createInstagramAutomatedFlow.fulfilled, (state, action) => {
        state.loading.messaging = false;
        state.automatedFlows.push(action.payload);
        state.error = null;
      })
      .addCase(createInstagramAutomatedFlow.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to create Instagram automated flow';
      })
      
      // Get Messaging Insights
      .addCase(getInstagramMessagingInsights.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(getInstagramMessagingInsights.fulfilled, (state, action) => {
        state.loading.messaging = false;
        state.insights = action.payload;
        state.error = null;
      })
      .addCase(getInstagramMessagingInsights.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to fetch Instagram messaging insights';
      })
      
      // Get Conversation Stats
      .addCase(getInstagramConversationStats.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(getInstagramConversationStats.fulfilled, (state, action) => {
        state.loading.messaging = false;
        state.conversationStats = action.payload;
        state.error = null;
      })
      .addCase(getInstagramConversationStats.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to fetch Instagram conversation stats';
      })
      
      // Get Message
      .addCase(getInstagramMessage.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(getInstagramMessage.fulfilled, (state, action) => {
        state.loading.messaging = false;
        state.currentMessage = action.payload;
        state.error = null;
      })
      .addCase(getInstagramMessage.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to fetch Instagram message';
      })
      
      // Update Message Status
      .addCase(updateInstagramMessageStatus.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(updateInstagramMessageStatus.fulfilled, (state, action) => {
        state.loading.messaging = false;
        const message = state.messages.find(msg => msg.id === action.payload.messageId);
        if (message) {
          message.is_read = action.payload.status === 'read';
        }
        state.error = null;
      })
      .addCase(updateInstagramMessageStatus.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to update Instagram message status';
      })
      
      // Delete Message
      .addCase(deleteInstagramMessage.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(deleteInstagramMessage.fulfilled, (state, action) => {
        state.loading.messaging = false;
        state.messages = state.messages.filter(msg => msg.id !== action.payload);
        state.totalCount = Math.max(0, state.totalCount - 1);
        if (state.currentMessage?.id === action.payload) {
          state.currentMessage = null;
        }
        state.error = null;
      })
      .addCase(deleteInstagramMessage.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to delete Instagram message';
      })
      
      // Archive Conversation
      .addCase(archiveInstagramConversation.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(archiveInstagramConversation.fulfilled, (state, action) => {
        state.loading.messaging = false;
        const conversation = state.conversations.find(conv => conv.id === action.payload);
        if (conversation) {
          // Mark as archived (you might want to add an archived field to the conversation type)
          conversation.can_reply = false;
        }
        state.error = null;
      })
      .addCase(archiveInstagramConversation.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to archive Instagram conversation';
      })
      
      // Get Conversation Analytics
      .addCase(getInstagramConversationAnalytics.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(getInstagramConversationAnalytics.fulfilled, (state, action) => {
        state.loading.messaging = false;
        state.conversationAnalytics = action.payload;
        state.error = null;
      })
      .addCase(getInstagramConversationAnalytics.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to fetch Instagram conversation analytics';
      })
      
      // Bulk Mark Conversations as Read
      .addCase(bulkMarkInstagramConversationsRead.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(bulkMarkInstagramConversationsRead.fulfilled, (state, action) => {
        state.loading.messaging = false;
        action.payload.forEach(conversationId => {
          const conversation = state.conversations.find(conv => conv.id === conversationId);
          if (conversation) {
            conversation.unread_count = 0;
          }
        });
        state.error = null;
      })
      .addCase(bulkMarkInstagramConversationsRead.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to bulk mark Instagram conversations as read';
      })
      
      // Search Messages
      .addCase(searchInstagramMessages.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(searchInstagramMessages.fulfilled, (state, action) => {
        state.loading.messaging = false;
        state.messages = action.payload.messages;
        state.pagination = action.payload.pagination;
        state.totalCount = action.payload.totalCount;
        state.error = null;
      })
      .addCase(searchInstagramMessages.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to search Instagram messages';
      })
      
      // Handle Messaging Webhook
      .addCase(handleInstagramMessagingWebhook.pending, (state) => {
        state.loading.messaging = true;
        state.error = null;
      })
      .addCase(handleInstagramMessagingWebhook.fulfilled, (state, action) => {
        state.loading.messaging = false;
        // Handle webhook data (new messages, conversation updates, etc.)
        state.error = null;
      })
      .addCase(handleInstagramMessagingWebhook.rejected, (state, action) => {
        state.loading.messaging = false;
        state.error = action.payload ?? 'Failed to handle Instagram messaging webhook';
      });
  },
});

export const {
  clearInstagramMessagingError,
  setCurrentConversation,
  setCurrentMessage,
  setFilters,
  clearFilters,
  updateConversationInList,
  updateMessageInList,
  addMessageToConversation,
  markConversationAsRead,
  updateConversationUnreadCount,
  resetInstagramMessaging,
} = instagramMessagingSlice.actions;

export default instagramMessagingSlice.reducer;
