import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  getInstagramUser,
  updateInstagramUser,
  deleteInstagramUser,
  getInstagramUserStats,
  getInstagramUserActivity,
  getInstagramUserInsights,
  getInstagramMediaInsights,
  getInstagramFollowers,
  deactivateInstagramUser,
  exportInstagramUserData,
} from './instagramUsers.thunk';
import {
  InstagramUser,
  InstagramUserStats,
  InstagramUserActivity,
  InstagramUserInsights,
  InstagramMediaInsights,
  InstagramUserUpdatePayload,
  InstagramFollowersInfo,
  InstagramLoadingState,
} from '../../lib/types/instagram.types';

interface InstagramUsersState {
  currentUser: InstagramUser | null;
  userStats: InstagramUserStats | null;
  userActivity: InstagramUserActivity[];
  userInsights: InstagramUserInsights | null;
  mediaInsights: InstagramMediaInsights | null;
  followers: InstagramFollowersInfo | null;
  loading: InstagramLoadingState;
  error: string | null;
  lastFetch: string | null;
  exportData: any | null;
}

const initialState: InstagramUsersState = {
  currentUser: null,
  userStats: null,
  userActivity: [],
  userInsights: null,
  mediaInsights: null,
  followers: null,
  loading: {
    auth: false,
    posts: false,
    messaging: false,
    comments: false,
    users: false,
    generate: false,
  },
  error: null,
  lastFetch: null,
  exportData: null,
};

const instagramUsersSlice = createSlice({
  name: 'instagramUsers',
  initialState,
  reducers: {
    clearInstagramUsersError: (state) => {
      state.error = null;
    },
    setCurrentUser: (state, action: PayloadAction<InstagramUser | null>) => {
      state.currentUser = action.payload;
    },
    updateUserInState: (state, action: PayloadAction<Partial<InstagramUser>>) => {
      if (state.currentUser) {
        state.currentUser = { ...state.currentUser, ...action.payload };
      }
    },
    clearExportData: (state) => {
      state.exportData = null;
    },
    resetInstagramUsers: (state) => {
      state.currentUser = null;
      state.userStats = null;
      state.userActivity = [];
      state.userInsights = null;
      state.mediaInsights = null;
      state.followers = null;
      state.error = null;
      state.lastFetch = null;
      state.exportData = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get User
      .addCase(getInstagramUser.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(getInstagramUser.fulfilled, (state, action) => {
        state.loading.users = false;
        state.currentUser = action.payload;
        state.lastFetch = new Date().toISOString();
        state.error = null;
      })
      .addCase(getInstagramUser.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to fetch Instagram user';
      })
      
      // Update User
      .addCase(updateInstagramUser.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(updateInstagramUser.fulfilled, (state, action) => {
        state.loading.users = false;
        state.currentUser = action.payload;
        state.error = null;
      })
      .addCase(updateInstagramUser.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to update Instagram user';
      })
      
      // Delete User
      .addCase(deleteInstagramUser.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(deleteInstagramUser.fulfilled, (state) => {
        state.loading.users = false;
        state.currentUser = null;
        state.userStats = null;
        state.userActivity = [];
        state.userInsights = null;
        state.mediaInsights = null;
        state.followers = null;
        state.error = null;
      })
      .addCase(deleteInstagramUser.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to delete Instagram user';
      })
      
      // Get User Stats
      .addCase(getInstagramUserStats.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(getInstagramUserStats.fulfilled, (state, action) => {
        state.loading.users = false;
        state.userStats = action.payload;
        state.error = null;
      })
      .addCase(getInstagramUserStats.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to fetch Instagram user stats';
      })
      
      // Get User Activity
      .addCase(getInstagramUserActivity.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(getInstagramUserActivity.fulfilled, (state, action) => {
        state.loading.users = false;
        state.userActivity = action.payload;
        state.error = null;
      })
      .addCase(getInstagramUserActivity.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to fetch Instagram user activity';
      })
      
      // Get User Insights
      .addCase(getInstagramUserInsights.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(getInstagramUserInsights.fulfilled, (state, action) => {
        state.loading.users = false;
        state.userInsights = action.payload;
        state.error = null;
      })
      .addCase(getInstagramUserInsights.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to fetch Instagram user insights';
      })
      
      // Get Media Insights
      .addCase(getInstagramMediaInsights.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(getInstagramMediaInsights.fulfilled, (state, action) => {
        state.loading.users = false;
        state.mediaInsights = action.payload;
        state.error = null;
      })
      .addCase(getInstagramMediaInsights.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to fetch Instagram media insights';
      })
      
      // Get Followers
      .addCase(getInstagramFollowers.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(getInstagramFollowers.fulfilled, (state, action) => {
        state.loading.users = false;
        state.followers = action.payload;
        state.error = null;
      })
      .addCase(getInstagramFollowers.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to fetch Instagram followers';
      })
      
      // Deactivate User
      .addCase(deactivateInstagramUser.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(deactivateInstagramUser.fulfilled, (state, action) => {
        state.loading.users = false;
        if (state.currentUser) {
          state.currentUser.isActive = false;
        }
        state.error = null;
      })
      .addCase(deactivateInstagramUser.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to deactivate Instagram user';
      })
      
      // Export User Data
      .addCase(exportInstagramUserData.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(exportInstagramUserData.fulfilled, (state, action) => {
        state.loading.users = false;
        state.exportData = action.payload;
        state.error = null;
      })
      .addCase(exportInstagramUserData.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to export Instagram user data';
      });
  },
});

export const {
  clearInstagramUsersError,
  setCurrentUser,
  updateUserInState,
  clearExportData,
  resetInstagramUsers,
} = instagramUsersSlice.actions;

export default instagramUsersSlice.reducer;
