import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  initFacebookAuth,
  handleFacebookCallback,
  createManualFacebookUser,
  getFacebookAuthStatus,
  refreshFacebookTokens,
} from './facebookAuth.thunk';
import { FacebookAuthState, FacebookAuthResponse } from '../../lib/types/facebook.types';

const initialState: FacebookAuthState = {
  isAuthenticated: false,
  userId: null,
  pageId: null,
  pageName: null,
  userName: null,
  longLivedToken: null,
  pageAccessToken: null,
  connectedAt: null,
  loading: false,
  error: null,
};

const facebookAuthSlice = createSlice({
  name: 'facebookAuth',
  initialState,
  reducers: {
    clearFacebookError: (state) => {
      state.error = null;
    },
    resetFacebookAuth: (state) => {
      state.isAuthenticated = false;
      state.userId = null;
      state.pageId = null;
      state.pageName = null;
      state.userName = null;
      state.longLivedToken = null;
      state.pageAccessToken = null;
      state.connectedAt = null;
      state.error = null;
    },
    setFacebookAuthData: (state, action: PayloadAction<FacebookAuthResponse>) => {
      const { isAuthenticated, userId, pageId, pageName, connectedAt } = action.payload;
      state.isAuthenticated = isAuthenticated;
      state.userId = userId;
      state.pageId = pageId;
      state.pageName = pageName;
      state.connectedAt = connectedAt;
    },
  },
  extraReducers: (builder) => {
    builder
      // Init Auth
      .addCase(initFacebookAuth.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(initFacebookAuth.fulfilled, (state) => {
        state.loading = false;
        // Auth URL is generated, user will be redirected
      })
      .addCase(initFacebookAuth.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to initialize Facebook authentication';
      })
      
      // Handle Callback
      .addCase(handleFacebookCallback.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(handleFacebookCallback.fulfilled, (state, action) => {
        const { isAuthenticated, userId, pageId, pageName, connectedAt } = action.payload;
        state.loading = false;
        state.isAuthenticated = isAuthenticated;
        state.userId = userId;
        state.pageId = pageId;
        state.pageName = pageName;
        state.connectedAt = connectedAt;
        state.error = null;
      })
      .addCase(handleFacebookCallback.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Facebook authentication failed';
      })
      
      // Manual User Creation
      .addCase(createManualFacebookUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createManualFacebookUser.fulfilled, (state, action) => {
        const { userId, pageId } = action.payload;
        state.loading = false;
        state.isAuthenticated = true;
        state.userId = userId;
        state.pageId = pageId;
        state.error = null;
      })
      .addCase(createManualFacebookUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to create manual Facebook user';
      })
      
      // Get Auth Status
      .addCase(getFacebookAuthStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getFacebookAuthStatus.fulfilled, (state, action) => {
        const { isAuthenticated, userId, pageId, pageName, connectedAt } = action.payload;
        state.loading = false;
        state.isAuthenticated = isAuthenticated;
        state.userId = userId;
        state.pageId = pageId;
        state.pageName = pageName;
        state.connectedAt = connectedAt;
        state.error = null;
      })
      .addCase(getFacebookAuthStatus.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.userId = null;
        state.pageId = null;
        state.pageName = null;
        state.connectedAt = null;
        state.error = action.payload ?? 'Failed to get Facebook authentication status';
      })
      
      // Refresh Tokens
      .addCase(refreshFacebookTokens.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(refreshFacebookTokens.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
        // Tokens are refreshed, user remains authenticated
      })
      .addCase(refreshFacebookTokens.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to refresh Facebook tokens';
        // Optionally, you might want to set isAuthenticated to false here
        // state.isAuthenticated = false;
      });
  },
});

export const { clearFacebookError, resetFacebookAuth, setFacebookAuthData } = facebookAuthSlice.actions;
export default facebookAuthSlice.reducer;
