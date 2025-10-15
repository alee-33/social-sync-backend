import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  createFacebookPost,
  createCustomFacebookPost,
  getUserFacebookPosts,
  getFacebookPost,
  updateFacebookPost,
  deleteFacebookPost,
  generateFacebookPostContent,
  scheduleFacebookPost,
} from './facebookPosts.thunk';
import {
  FacebookPost,
  FacebookPostCreatePayload,
  FacebookPostUpdatePayload,
  FacebookPostGeneratePayload,
  FacebookPostGenerateResponse,
  FacebookPostFilters,
  FacebookLoadingState,
} from '../../lib/types/facebook.types';

interface FacebookPostsState {
  posts: FacebookPost[];
  currentPost: FacebookPost | null;
  generatedContent: FacebookPostGenerateResponse | null;
  filters: FacebookPostFilters;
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
}

const initialState: FacebookPostsState = {
  posts: [],
  currentPost: null,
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
};

const facebookPostsSlice = createSlice({
  name: 'facebookPosts',
  initialState,
  reducers: {
    clearFacebookPostsError: (state) => {
      state.error = null;
    },
    clearGeneratedContent: (state) => {
      state.generatedContent = null;
    },
    setCurrentPost: (state, action: PayloadAction<FacebookPost | null>) => {
      state.currentPost = action.payload;
    },
    setFilters: (state, action: PayloadAction<FacebookPostFilters>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    updatePostInList: (state, action: PayloadAction<FacebookPost>) => {
      const index = state.posts.findIndex(post => post.id === action.payload.id);
      if (index !== -1) {
        state.posts[index] = action.payload;
      }
    },
    removePostFromList: (state, action: PayloadAction<string>) => {
      state.posts = state.posts.filter(post => post.id !== action.payload);
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
    resetFacebookPosts: (state) => {
      state.posts = [];
      state.currentPost = null;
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
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Post
      .addCase(createFacebookPost.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(createFacebookPost.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.posts.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(createFacebookPost.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to create Facebook post';
      })
      
      // Create Custom Post
      .addCase(createCustomFacebookPost.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(createCustomFacebookPost.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.posts.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(createCustomFacebookPost.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to create custom Facebook post';
      })
      
      // Get User Posts
      .addCase(getUserFacebookPosts.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(getUserFacebookPosts.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.posts = action.payload.posts;
        state.pagination = action.payload.pagination;
        state.totalCount = action.payload.totalCount;
        state.lastFetch = new Date().toISOString();
        state.error = null;
      })
      .addCase(getUserFacebookPosts.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to fetch Facebook posts';
      })
      
      // Get Single Post
      .addCase(getFacebookPost.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(getFacebookPost.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.currentPost = action.payload;
        state.error = null;
      })
      .addCase(getFacebookPost.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to fetch Facebook post';
      })
      
      // Update Post
      .addCase(updateFacebookPost.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(updateFacebookPost.fulfilled, (state, action) => {
        state.loading.posts = false;
        const index = state.posts.findIndex(post => post.id === action.payload.id);
        if (index !== -1) {
          state.posts[index] = action.payload;
        }
        if (state.currentPost?.id === action.payload.id) {
          state.currentPost = action.payload;
        }
        state.error = null;
      })
      .addCase(updateFacebookPost.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to update Facebook post';
      })
      
      // Delete Post
      .addCase(deleteFacebookPost.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(deleteFacebookPost.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.posts = state.posts.filter(post => post.id !== action.payload);
        state.totalCount = Math.max(0, state.totalCount - 1);
        if (state.currentPost?.id === action.payload) {
          state.currentPost = null;
        }
        state.error = null;
      })
      .addCase(deleteFacebookPost.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to delete Facebook post';
      })
      
      // Generate Post Content
      .addCase(generateFacebookPostContent.pending, (state) => {
        state.loading.generate = true;
        state.error = null;
      })
      .addCase(generateFacebookPostContent.fulfilled, (state, action) => {
        state.loading.generate = false;
        state.generatedContent = action.payload;
        state.error = null;
      })
      .addCase(generateFacebookPostContent.rejected, (state, action) => {
        state.loading.generate = false;
        state.error = action.payload ?? 'Failed to generate Facebook post content';
      })
      
      // Schedule Post
      .addCase(scheduleFacebookPost.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(scheduleFacebookPost.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.posts.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(scheduleFacebookPost.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to schedule Facebook post';
      });
  },
});

export const {
  clearFacebookPostsError,
  clearGeneratedContent,
  setCurrentPost,
  setFilters,
  clearFilters,
  updatePostInList,
  removePostFromList,
  resetFacebookPosts,
} = facebookPostsSlice.actions;

export default facebookPostsSlice.reducer;
