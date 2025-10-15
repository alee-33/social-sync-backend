import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  getPostFacebookComments,
  createFacebookComment,
  generateFacebookComment,
  getFacebookComment,
  deleteFacebookComment,
  replyToFacebookComment,
  likeFacebookComment,
  unlikeFacebookComment,
  generateFacebookCommentContent,
} from './facebookComments.thunk';
import {
  FacebookComment,
  FacebookCommentCreatePayload,
  FacebookCommentReplyPayload,
  FacebookCommentGeneratePayload,
  FacebookCommentGenerateResponse,
  FacebookCommentFilters,
  FacebookLoadingState,
} from '../../lib/types/facebook.types';

interface FacebookCommentsState {
  comments: FacebookComment[];
  currentComment: FacebookComment | null;
  generatedContent: FacebookCommentGenerateResponse | null;
  filters: FacebookCommentFilters;
  pagination: {
    hasNext: boolean;
    hasPrevious: boolean;
    nextCursor: string | null;
    previousCursor: string | null;
  };
  loading: FacebookLoadingState;
  error: string | null;
  totalCount: number;
  lastFetch: string | null;
  currentPostId: string | null;
}

const initialState: FacebookCommentsState = {
  comments: [],
  currentComment: null,
  generatedContent: null,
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
    comments: false,
    users: false,
    generate: false,
  },
  error: null,
  totalCount: 0,
  lastFetch: null,
  currentPostId: null,
};

const facebookCommentsSlice = createSlice({
  name: 'facebookComments',
  initialState,
  reducers: {
    clearFacebookCommentsError: (state) => {
      state.error = null;
    },
    clearGeneratedContent: (state) => {
      state.generatedContent = null;
    },
    setCurrentComment: (state, action: PayloadAction<FacebookComment | null>) => {
      state.currentComment = action.payload;
    },
    setCurrentPostId: (state, action: PayloadAction<string | null>) => {
      state.currentPostId = action.payload;
    },
    setFilters: (state, action: PayloadAction<FacebookCommentFilters>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    updateCommentInList: (state, action: PayloadAction<FacebookComment>) => {
      const index = state.comments.findIndex(comment => comment.id === action.payload.id);
      if (index !== -1) {
        state.comments[index] = action.payload;
      }
    },
    removeCommentFromList: (state, action: PayloadAction<string>) => {
      state.comments = state.comments.filter(comment => comment.id !== action.payload);
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
    addReplyToComment: (state, action: PayloadAction<{ commentId: string; reply: FacebookComment }>) => {
      const { commentId, reply } = action.payload;
      const comment = state.comments.find(c => c.id === commentId);
      if (comment && comment.replies) {
        comment.replies.data.push(reply);
        comment.replies.summary.total_count += 1;
      }
    },
    updateCommentLikes: (state, action: PayloadAction<{ commentId: string; liked: boolean; userId: string }>) => {
      const { commentId, liked, userId } = action.payload;
      const comment = state.comments.find(c => c.id === commentId);
      if (comment) {
        if (liked) {
          comment.likes.data.push({ id: userId, name: '' });
          comment.likes.summary.total_count += 1;
        } else {
          comment.likes.data = comment.likes.data.filter(like => like.id !== userId);
          comment.likes.summary.total_count = Math.max(0, comment.likes.summary.total_count - 1);
        }
      }
    },
    resetFacebookComments: (state) => {
      state.comments = [];
      state.currentComment = null;
      state.generatedContent = null;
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
      state.currentPostId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Post Comments
      .addCase(getPostFacebookComments.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(getPostFacebookComments.fulfilled, (state, action) => {
        state.loading.comments = false;
        state.comments = action.payload.comments;
        state.pagination = action.payload.pagination;
        state.totalCount = action.payload.totalCount;
        state.lastFetch = new Date().toISOString();
        state.error = null;
      })
      .addCase(getPostFacebookComments.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to fetch Facebook comments';
      })
      
      // Create Comment
      .addCase(createFacebookComment.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(createFacebookComment.fulfilled, (state, action) => {
        state.loading.comments = false;
        state.comments.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(createFacebookComment.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to create Facebook comment';
      })
      
      // Generate Comment
      .addCase(generateFacebookComment.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(generateFacebookComment.fulfilled, (state, action) => {
        state.loading.comments = false;
        state.comments.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(generateFacebookComment.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to generate Facebook comment';
      })
      
      // Get Single Comment
      .addCase(getFacebookComment.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(getFacebookComment.fulfilled, (state, action) => {
        state.loading.comments = false;
        state.currentComment = action.payload;
        state.error = null;
      })
      .addCase(getFacebookComment.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to fetch Facebook comment';
      })
      
      // Delete Comment
      .addCase(deleteFacebookComment.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(deleteFacebookComment.fulfilled, (state, action) => {
        state.loading.comments = false;
        state.comments = state.comments.filter(comment => comment.id !== action.payload);
        state.totalCount = Math.max(0, state.totalCount - 1);
        if (state.currentComment?.id === action.payload) {
          state.currentComment = null;
        }
        state.error = null;
      })
      .addCase(deleteFacebookComment.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to delete Facebook comment';
      })
      
      // Reply to Comment
      .addCase(replyToFacebookComment.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(replyToFacebookComment.fulfilled, (state, action) => {
        state.loading.comments = false;
        const { commentId, reply } = action.payload;
        const comment = state.comments.find(c => c.id === commentId);
        if (comment && comment.replies) {
          comment.replies.data.push(reply);
          comment.replies.summary.total_count += 1;
        }
        state.error = null;
      })
      .addCase(replyToFacebookComment.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to reply to Facebook comment';
      })
      
      // Like Comment
      .addCase(likeFacebookComment.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(likeFacebookComment.fulfilled, (state, action) => {
        state.loading.comments = false;
        const { commentId, userId } = action.payload;
        const comment = state.comments.find(c => c.id === commentId);
        if (comment) {
          comment.likes.data.push({ id: userId, name: '' });
          comment.likes.summary.total_count += 1;
        }
        state.error = null;
      })
      .addCase(likeFacebookComment.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to like Facebook comment';
      })
      
      // Unlike Comment
      .addCase(unlikeFacebookComment.pending, (state) => {
        state.loading.comments = true;
        state.error = null;
      })
      .addCase(unlikeFacebookComment.fulfilled, (state, action) => {
        state.loading.comments = false;
        const { commentId, userId } = action.payload;
        const comment = state.comments.find(c => c.id === commentId);
        if (comment) {
          comment.likes.data = comment.likes.data.filter(like => like.id !== userId);
          comment.likes.summary.total_count = Math.max(0, comment.likes.summary.total_count - 1);
        }
        state.error = null;
      })
      .addCase(unlikeFacebookComment.rejected, (state, action) => {
        state.loading.comments = false;
        state.error = action.payload ?? 'Failed to unlike Facebook comment';
      })
      
      // Generate Comment Content
      .addCase(generateFacebookCommentContent.pending, (state) => {
        state.loading.generate = true;
        state.error = null;
      })
      .addCase(generateFacebookCommentContent.fulfilled, (state, action) => {
        state.loading.generate = false;
        state.generatedContent = action.payload;
        state.error = null;
      })
      .addCase(generateFacebookCommentContent.rejected, (state, action) => {
        state.loading.generate = false;
        state.error = action.payload ?? 'Failed to generate Facebook comment content';
      });
  },
});

export const {
  clearFacebookCommentsError,
  clearGeneratedContent,
  setCurrentComment,
  setCurrentPostId,
  setFilters,
  clearFilters,
  updateCommentInList,
  removeCommentFromList,
  addReplyToComment,
  updateCommentLikes,
  resetFacebookComments,
} = facebookCommentsSlice.actions;

export default facebookCommentsSlice.reducer;
