import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  createInstagramContainer,
  createInstagramCarouselContainer,
  checkInstagramContainerStatus,
  uploadInstagramVideo,
  publishInstagramMedia,
  publishInstagramImagePost,
  publishInstagramVideoPost,
  publishInstagramReelsPost,
  publishInstagramCarouselPost,
  batchPublishInstagramPosts,
  getInstagramPublishingLimit,
  getInstagramMediaDetails,
  getUserInstagramMedia,
} from './instagramPosts.thunk';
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
  InstagramLoadingState,
} from '../../lib/types/instagram.types';

interface InstagramPostsState {
  media: InstagramMedia[];
  currentMedia: InstagramMedia | null;
  containers: InstagramContainer[];
  currentContainer: InstagramContainer | null;
  filters: InstagramMediaFilters;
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
  rateLimit: {
    current_usage: number;
    limit: number;
    remaining: number;
    reset_time: string;
  } | null;
}

const initialState: InstagramPostsState = {
  media: [],
  currentMedia: null,
  containers: [],
  currentContainer: null,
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
  rateLimit: null,
};

const instagramPostsSlice = createSlice({
  name: 'instagramPosts',
  initialState,
  reducers: {
    clearInstagramPostsError: (state) => {
      state.error = null;
    },
    setCurrentMedia: (state, action: PayloadAction<InstagramMedia | null>) => {
      state.currentMedia = action.payload;
    },
    setCurrentContainer: (state, action: PayloadAction<InstagramContainer | null>) => {
      state.currentContainer = action.payload;
    },
    setFilters: (state, action: PayloadAction<InstagramMediaFilters>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    updateMediaInList: (state, action: PayloadAction<InstagramMedia>) => {
      const index = state.media.findIndex(media => media.id === action.payload.id);
      if (index !== -1) {
        state.media[index] = action.payload;
      }
    },
    removeMediaFromList: (state, action: PayloadAction<string>) => {
      state.media = state.media.filter(media => media.id !== action.payload);
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
    updateContainerInList: (state, action: PayloadAction<InstagramContainer>) => {
      const index = state.containers.findIndex(container => container.id === action.payload.id);
      if (index !== -1) {
        state.containers[index] = action.payload;
      }
    },
    resetInstagramPosts: (state) => {
      state.media = [];
      state.currentMedia = null;
      state.containers = [];
      state.currentContainer = null;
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
      state.rateLimit = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Container
      .addCase(createInstagramContainer.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(createInstagramContainer.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.containers.push(action.payload);
        state.currentContainer = action.payload;
        state.error = null;
      })
      .addCase(createInstagramContainer.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to create Instagram container';
      })
      
      // Create Carousel Container
      .addCase(createInstagramCarouselContainer.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(createInstagramCarouselContainer.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.containers.push(action.payload);
        state.currentContainer = action.payload;
        state.error = null;
      })
      .addCase(createInstagramCarouselContainer.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to create Instagram carousel container';
      })
      
      // Check Container Status
      .addCase(checkInstagramContainerStatus.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(checkInstagramContainerStatus.fulfilled, (state, action) => {
        state.loading.posts = false;
        const index = state.containers.findIndex(container => container.id === action.payload.id);
        if (index !== -1) {
          state.containers[index] = action.payload;
        }
        if (state.currentContainer?.id === action.payload.id) {
          state.currentContainer = action.payload;
        }
        state.error = null;
      })
      .addCase(checkInstagramContainerStatus.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to check Instagram container status';
      })
      
      // Upload Video
      .addCase(uploadInstagramVideo.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(uploadInstagramVideo.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.error = null;
        // Video upload completed
      })
      .addCase(uploadInstagramVideo.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to upload Instagram video';
      })
      
      // Publish Media
      .addCase(publishInstagramMedia.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(publishInstagramMedia.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.media.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(publishInstagramMedia.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to publish Instagram media';
      })
      
      // Publish Image Post
      .addCase(publishInstagramImagePost.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(publishInstagramImagePost.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.media.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(publishInstagramImagePost.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to publish Instagram image post';
      })
      
      // Publish Video Post
      .addCase(publishInstagramVideoPost.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(publishInstagramVideoPost.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.media.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(publishInstagramVideoPost.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to publish Instagram video post';
      })
      
      // Publish Reels Post
      .addCase(publishInstagramReelsPost.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(publishInstagramReelsPost.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.media.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(publishInstagramReelsPost.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to publish Instagram Reels post';
      })
      
      // Publish Carousel Post
      .addCase(publishInstagramCarouselPost.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(publishInstagramCarouselPost.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.media.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(publishInstagramCarouselPost.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to publish Instagram carousel post';
      })
      
      // Batch Publish Posts
      .addCase(batchPublishInstagramPosts.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(batchPublishInstagramPosts.fulfilled, (state, action) => {
        state.loading.posts = false;
        const { results } = action.payload;
        results.forEach(result => {
          if (result.success) {
            state.media.unshift(result.result);
            state.totalCount += 1;
          }
        });
        state.error = null;
      })
      .addCase(batchPublishInstagramPosts.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to batch publish Instagram posts';
      })
      
      // Get Publishing Limit
      .addCase(getInstagramPublishingLimit.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(getInstagramPublishingLimit.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.rateLimit = action.payload;
        state.error = null;
      })
      .addCase(getInstagramPublishingLimit.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to get Instagram publishing limit';
      })
      
      // Get Media Details
      .addCase(getInstagramMediaDetails.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(getInstagramMediaDetails.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.currentMedia = action.payload;
        state.error = null;
      })
      .addCase(getInstagramMediaDetails.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to fetch Instagram media details';
      })
      
      // Get User Media
      .addCase(getUserInstagramMedia.pending, (state) => {
        state.loading.posts = true;
        state.error = null;
      })
      .addCase(getUserInstagramMedia.fulfilled, (state, action) => {
        state.loading.posts = false;
        state.media = action.payload.media;
        state.pagination = action.payload.pagination;
        state.totalCount = action.payload.totalCount;
        state.lastFetch = new Date().toISOString();
        state.error = null;
      })
      .addCase(getUserInstagramMedia.rejected, (state, action) => {
        state.loading.posts = false;
        state.error = action.payload ?? 'Failed to fetch Instagram user media';
      });
  },
});

export const {
  clearInstagramPostsError,
  setCurrentMedia,
  setCurrentContainer,
  setFilters,
  clearFilters,
  updateMediaInList,
  removeMediaFromList,
  updateContainerInList,
  resetInstagramPosts,
} = instagramPostsSlice.actions;

export default instagramPostsSlice.reducer;
