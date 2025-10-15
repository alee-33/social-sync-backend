import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  getInstagramMediaComments,
  getInstagramComment,
  getInstagramCommentReplies,
  replyToInstagramComment,
  sendInstagramPrivateReply,
  hideInstagramComment,
  unhideInstagramComment,
  toggleInstagramCommentVisibility,
  deleteInstagramComment,
  enableInstagramMediaComments,
  disableInstagramMediaComments,
  getInstagramCommentAnalytics,
  searchInstagramComments,
  bulkModerateInstagramComments,
  getInstagramModerationSummary,
  handleInstagramCommentWebhook,
} from './instagramComments.thunk';
import {
  InstagramComment,
  InstagramCommentCreatePayload,
  InstagramCommentReplyPayload,
  InstagramPrivateReplyPayload,
  InstagramCommentBulkModeratePayload,
  InstagramCommentSearchParams,
  InstagramCommentAnalytics,
  InstagramCommentFilters,
  InstagramLoadingState,
} from '../../lib/types/instagram.types';

interface InstagramCommentsState {
  comments: InstagramComment[];
  currentComment: InstagramComment | null;
  filters: InstagramCommentFilters;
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
  currentMediaId: string | null;
  analytics: InstagramCommentAnalytics | null;
  moderationSummary: {
    total_comments: number;
    visible_comments: number;
    hidden_comments: number;
    deleted_comments: number;
    pending_moderation: number;
    spam_comments: number;
    inappropriate_comments: number;
  } | null;
}

const initialState: InstagramCommentsState = {
  comments: [],
  currentComment: null,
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
  currentMediaId: null,
  analytics: null,
  moderationSummary: null,
};

const instagramCommentsSlice = createSlice({
  name: 'instagramComments',
  initialState,
  reducers: {
    clearInstagramCommentsError: (state) => {
      state.error = null;
    },
    setCurrentComment: (state, action: PayloadAction<InstagramComment | null>) => {
      state.currentComment = action.payload;
    },
    setCurrentMediaId: (state, action: PayloadAction<string | null>) => {
      state.currentMediaId = action.payload;
    },
    setFilters: (state, action: PayloadAction<InstagramCommentFilters>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    updateCommentInList: (state, action: PayloadAction<InstagramComment>) => {
      const index = state.comments.findIndex(comment => comment.id === action.payload.id);
      if (index !== -1) {
        state.comments[index] = action.payload;
      }
    },
    removeCommentFromList: (state, action: PayloadAction<string>) => {
      state.comments = state.comments.filter(comment => comment.id !== action.payload);
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
    addReplyToComment: (state, action: PayloadAction<{ commentId: string; reply: InstagramComment }>) => {
      const { commentId, reply } = action.payload;
      const comment = state.comments.find(c => c.id === commentId);
      if (comment && comment.replies) {
        comment.replies.data.push(reply);
      }
    },
    updateCommentVisibility: (state, action: PayloadAction<{ commentId: string; hidden: boolean }>) => {
      const { commentId, hidden } = action.payload;
      const comment = state.comments.find(c => c.id === commentId);
      if (comment) {
        comment.hidden = hidden;
      }
    },
    updateCommentLikes: (state, action: PayloadAction<{ commentId: string; likeCount: number }>) => {
      const { commentId, likeCount } = action.payload;
      const comment = state.comments.find(c => c.id === commentId);
      if (comment) {
        comment.like_count = likeCount;
      }
    },
    resetInstagramComments: (state) => {
      state.comments = [];
      state.currentComment = null;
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
      state.currentMediaId = null;
      state.analytics = null;
      state.moderationSummary = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Media Comments
      .addCase(getInstagramMediaComments.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(getInstagramMediaComments.fulfilled, (state, action) => {
        state.loading.comments = false;
        state.comments = action.payload.comments;
        state.pagination = action.payload.pagination;
        state.totalCount = action.payload.totalCount;
        state.lastFetch = new Date().toISOString();
        state.error = null;
      })
      .addCase(getInstagramMediaComments.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to fetch Instagram comments';
      })
      
      // Get Single Comment
      .addCase(getInstagramComment.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(getInstagramComment.fulfilled, (state, action) => {
        state.loading.comments = false;
        state.currentComment = action.payload;
        state.error = null;
      })
      .addCase(getInstagramComment.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to fetch Instagram comment';
      })
      
      // Get Comment Replies
      .addCase(getInstagramCommentReplies.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(getInstagramCommentReplies.fulfilled, (state, action) => {
        state.loading.comments = false;
        const { commentId, replies } = action.payload;
        const comment = state.comments.find(c => c.id === commentId);
        if (comment) {
          comment.replies = {
            data: replies,
            paging: action.payload.pagination
          };
        }
        state.error = null;
      })
      .addCase(getInstagramCommentReplies.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to fetch Instagram comment replies';
      })
      
      // Reply to Comment
      .addCase(replyToInstagramComment.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(replyToInstagramComment.fulfilled, (state, action) => {
        state.loading.comments = false;
        const { commentId, reply } = action.payload;
        const comment = state.comments.find(c => c.id === commentId);
        if (comment && comment.replies) {
          comment.replies.data.push(reply);
        }
        state.error = null;
      })
      .addCase(replyToInstagramComment.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to reply to Instagram comment';
      })
      
      // Send Private Reply
      .addCase(sendInstagramPrivateReply.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(sendInstagramPrivateReply.fulfilled, (state, action) => {
        state.loading.comments = false;
        state.error = null;
        // Private reply sent successfully
      })
      .addCase(sendInstagramPrivateReply.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to send Instagram private reply';
      })
      
      // Hide Comment
      .addCase(hideInstagramComment.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(hideInstagramComment.fulfilled, (state, action) => {
        state.loading.comments = false;
        const comment = state.comments.find(c => c.id === action.payload);
        if (comment) {
          comment.hidden = true;
        }
        state.error = null;
      })
      .addCase(hideInstagramComment.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to hide Instagram comment';
      })
      
      // Unhide Comment
      .addCase(unhideInstagramComment.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(unhideInstagramComment.fulfilled, (state, action) => {
        state.loading.comments = false;
        const comment = state.comments.find(c => c.id === action.payload);
        if (comment) {
          comment.hidden = false;
        }
        state.error = null;
      })
      .addCase(unhideInstagramComment.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to unhide Instagram comment';
      })
      
      // Toggle Comment Visibility
      .addCase(toggleInstagramCommentVisibility.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(toggleInstagramCommentVisibility.fulfilled, (state, action) => {
        state.loading.comments = false;
        const { commentId, hidden } = action.payload;
        const comment = state.comments.find(c => c.id === commentId);
        if (comment) {
          comment.hidden = hidden;
        }
        state.error = null;
      })
      .addCase(toggleInstagramCommentVisibility.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to toggle Instagram comment visibility';
      })
      
      // Delete Comment
      .addCase(deleteInstagramComment.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(deleteInstagramComment.fulfilled, (state, action) => {
        state.loading.comments = false;
        state.comments = state.comments.filter(comment => comment.id !== action.payload);
        state.totalCount = Math.max(0, state.totalCount - 1);
        if (state.currentComment?.id === action.payload) {
          state.currentComment = null;
        }
        state.error = null;
      })
      .addCase(deleteInstagramComment.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to delete Instagram comment';
      })
      
      // Enable Media Comments
      .addCase(enableInstagramMediaComments.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(enableInstagramMediaComments.fulfilled, (state, action) => {
        state.loading.comments = false;
        state.error = null;
        // Media comments enabled successfully
      })
      .addCase(enableInstagramMediaComments.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to enable Instagram media comments';
      })
      
      // Disable Media Comments
      .addCase(disableInstagramMediaComments.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(disableInstagramMediaComments.fulfilled, (state, action) => {
        state.loading.comments = false;
        state.error = null;
        // Media comments disabled successfully
      })
      .addCase(disableInstagramMediaComments.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to disable Instagram media comments';
      })
      
      // Get Comment Analytics
      .addCase(getInstagramCommentAnalytics.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(getInstagramCommentAnalytics.fulfilled, (state, action) => {
        state.loading.comments = false;
        state.analytics = action.payload;
        state.error = null;
      })
      .addCase(getInstagramCommentAnalytics.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to fetch Instagram comment analytics';
      })
      
      // Search Comments
      .addCase(searchInstagramComments.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(searchInstagramComments.fulfilled, (state, action) => {
        state.loading.comments = false;
        state.comments = action.payload.comments;
        state.pagination = action.payload.pagination;
        state.totalCount = action.payload.totalCount;
        state.error = null;
      })
      .addCase(searchInstagramComments.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to search Instagram comments';
      })
      
      // Bulk Moderate Comments
      .addCase(bulkModerateInstagramComments.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(bulkModerateInstagramComments.fulfilled, (state, action) => {
        state.loading.comments = false;
        const { results } = action.payload;
        results.forEach(result => {
          if (result.success) {
            const comment = state.comments.find(c => c.id === result.comment_id);
            if (comment) {
              if (result.action === 'hide') comment.hidden = true;
              else if (result.action === 'unhide') comment.hidden = false;
              else if (result.action === 'delete') {
                state.comments = state.comments.filter(c => c.id !== result.comment_id);
                state.totalCount = Math.max(0, state.totalCount - 1);
              }
            }
          }
        });
        state.error = null;
      })
      .addCase(bulkModerateInstagramComments.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to bulk moderate Instagram comments';
      })
      
      // Get Moderation Summary
      .addCase(getInstagramModerationSummary.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(getInstagramModerationSummary.fulfilled, (state, action) => {
        state.loading.comments = false;
        state.moderationSummary = action.payload;
        state.error = null;
      })
      .addCase(getInstagramModerationSummary.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to fetch Instagram moderation summary';
      })
      
      // Handle Comment Webhook
      .addCase(handleInstagramCommentWebhook.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(handleInstagramCommentWebhook.fulfilled, (state, action) => {
        state.loading.comments = false;
        // Handle webhook data (new comments, comment updates, etc.)
        state.error = null;
      })
      .addCase(handleInstagramCommentWebhook.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to handle Instagram comment webhook';
      });
  },
});

export const {
  clearInstagramCommentsError,
  setCurrentComment,
  setCurrentMediaId,
  setFilters,
  clearFilters,
  updateCommentInList,
  removeCommentFromList,
  addReplyToComment,
  updateCommentVisibility,
  updateCommentLikes,
  resetInstagramComments,
} = instagramCommentsSlice.actions;

export default instagramCommentsSlice.reducer;
