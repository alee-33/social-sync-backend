import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  getFacebookUser,
  updateFacebookUser,
  deleteFacebookUser,
  getFacebookUserStats,
  getFacebookUserActivity,
  deactivateFacebookUser,
  exportFacebookUserData,
  getFacebookPageDetails,
  getFacebookUserDetails,
} from './facebookUsers.thunk';
import {
  FacebookUser,
  FacebookUserStats,
  FacebookUserActivity,
  FacebookUserUpdatePayload,
  FacebookPageDetails,
  FacebookUserDetails,
  FacebookLoadingState,
} from '../../lib/types/facebook.types';

interface FacebookUsersState {
  currentUser: FacebookUser | null;
  userStats: FacebookUserStats | null;
  userActivity: FacebookUserActivity[];
  pageDetails: FacebookPageDetails | null;
  userDetails: FacebookUserDetails | null;
  loading: FacebookLoadingState;
  error: string | null;
  lastFetch: string | null;
  exportData: any | null;
}

const initialState: FacebookUsersState = {
  currentUser: null,
  userStats: null,
  userActivity: [],
  pageDetails: null,
  userDetails: null,
  loading: {
    auth: false,
    posts: false,
    comments: false,
    users: false,
    generate: false,
  },
  error: null,
  lastFetch: null,
  exportData: null,
};

const facebookUsersSlice = createSlice({
  name: 'facebookUsers',
  initialState,
  reducers: {
    clearFacebookUsersError: (state) => {
      state.error = null;
    },
    setCurrentUser: (state, action: PayloadAction<FacebookUser | null>) => {
      state.currentUser = action.payload;
    },
    updateUserInState: (state, action: PayloadAction<Partial<FacebookUser>>) => {
      if (state.currentUser) {
        state.currentUser = { ...state.currentUser, ...action.payload };
      }
    },
    clearExportData: (state) => {
      state.exportData = null;
    },
    resetFacebookUsers: (state) => {
      state.currentUser = null;
      state.userStats = null;
      state.userActivity = [];
      state.pageDetails = null;
      state.userDetails = null;
      state.error = null;
      state.lastFetch = null;
      state.exportData = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get User
      .addCase(getFacebookUser.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(getFacebookUser.fulfilled, (state, action) => {
        state.loading.users = false;
        state.currentUser = action.payload;
        state.lastFetch = new Date().toISOString();
        state.error = null;
      })
      .addCase(getFacebookUser.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to fetch Facebook user';
      })
      
      // Update User
      .addCase(updateFacebookUser.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(updateFacebookUser.fulfilled, (state, action) => {
        state.loading.users = false;
        state.currentUser = action.payload;
        state.error = null;
      })
      .addCase(updateFacebookUser.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to update Facebook user';
      })
      
      // Delete User
      .addCase(deleteFacebookUser.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(deleteFacebookUser.fulfilled, (state) => {
        state.loading.users = false;
        state.currentUser = null;
        state.userStats = null;
        state.userActivity = [];
        state.pageDetails = null;
        state.userDetails = null;
        state.error = null;
      })
      .addCase(deleteFacebookUser.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to delete Facebook user';
      })
      
      // Get User Stats
      .addCase(getFacebookUserStats.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(getFacebookUserStats.fulfilled, (state, action) => {
        state.loading.users = false;
        state.userStats = action.payload;
        state.error = null;
      })
      .addCase(getFacebookUserStats.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to fetch Facebook user stats';
      })
      
      // Get User Activity
      .addCase(getFacebookUserActivity.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(getFacebookUserActivity.fulfilled, (state, action) => {
        state.loading.users = false;
        state.userActivity = action.payload;
        state.error = null;
      })
      .addCase(getFacebookUserActivity.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to fetch Facebook user activity';
      })
      
      // Deactivate User
      .addCase(deactivateFacebookUser.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(deactivateFacebookUser.fulfilled, (state, action) => {
        state.loading.users = false;
        if (state.currentUser) {
          state.currentUser.isActive = false;
        }
        state.error = null;
      })
      .addCase(deactivateFacebookUser.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to deactivate Facebook user';
      })
      
      // Export User Data
      .addCase(exportFacebookUserData.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(exportFacebookUserData.fulfilled, (state, action) => {
        state.loading.users = false;
        state.exportData = action.payload;
        state.error = null;
      })
      .addCase(exportFacebookUserData.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to export Facebook user data';
      })
      
      // Get Page Details
      .addCase(getFacebookPageDetails.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(getFacebookPageDetails.fulfilled, (state, action) => {
        state.loading.users = false;
        state.pageDetails = action.payload;
        state.error = null;
      })
      .addCase(getFacebookPageDetails.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to fetch Facebook page details';
      })
      
      // Get User Details
      .addCase(getFacebookUserDetails.pending, (state) => {
        state.loading.users = true;
        state.error = null;
      })
      .addCase(getFacebookUserDetails.fulfilled, (state, action) => {
        state.loading.users = false;
        state.userDetails = action.payload;
        state.error = null;
      })
      .addCase(getFacebookUserDetails.rejected, (state, action) => {
        state.loading.users = false;
        state.error = action.payload ?? 'Failed to fetch Facebook user details';
      });
  },
});

export const {
  clearFacebookUsersError,
  setCurrentUser,
  updateUserInState,
  clearExportData,
  resetFacebookUsers,
} = facebookUsersSlice.actions;

export default facebookUsersSlice.reducer;
