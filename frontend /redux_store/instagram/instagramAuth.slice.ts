import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  initInstagramAuth,
  handleInstagramCallback,
  initInstagramBusinessAuth,
  handleInstagramBusinessCallback,
  getInstagramAuthStatus,
  refreshInstagramTokens,
  getInstagramAccountInfo,
  requestDataDeletion,
  getDataDeletionStatus,
} from './instagramAuth.thunk';
import { InstagramAuthState, InstagramAuthResponse } from '../../lib/types/instagram.types';

const initialState: InstagramAuthState = {
  isAuthenticated: false,
  userId: null,
  instagramBusinessId: null,
  instagramUserId: null,
  username: null,
  name: null,
  authType: null,
  longLivedToken: null,
  pageAccessToken: null,
  instagramUserAccessToken: null,
  connectedAt: null,
  loading: false,
  error: null,
};

const instagramAuthSlice = createSlice({
  name: 'instagramAuth',
  initialState,
  reducers: {
    clearInstagramError: (state) => {
      state.error = null;
    },
    resetInstagramAuth: (state) => {
      state.isAuthenticated = false;
      state.userId = null;
      state.instagramBusinessId = null;
      state.instagramUserId = null;
      state.username = null;
      state.name = null;
      state.authType = null;
      state.longLivedToken = null;
      state.pageAccessToken = null;
      state.instagramUserAccessToken = null;
      state.connectedAt = null;
      state.error = null;
    },
    setInstagramAuthData: (state, action: PayloadAction<InstagramAuthResponse>) => {
      const { 
        isAuthenticated, 
        userId, 
        instagramBusinessId, 
        instagramUserId, 
        username, 
        name, 
        authType, 
        connectedAt 
      } = action.payload;
      state.isAuthenticated = isAuthenticated;
      state.userId = userId;
      state.instagramBusinessId = instagramBusinessId;
      state.instagramUserId = instagramUserId;
      state.username = username;
      state.name = name;
      state.authType = authType;
      state.connectedAt = connectedAt;
    },
  },
  extraReducers: (builder) => {
    builder
      // Init Auth (Traditional Facebook Login)
      .addCase(initInstagramAuth.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(initInstagramAuth.fulfilled, (state) => {
        state.loading = false;
        // Auth URL is generated, user will be redirected
      })
      .addCase(initInstagramAuth.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to initialize Instagram authentication';
      })
      
      // Handle Callback (Traditional Facebook Login)
      .addCase(handleInstagramCallback.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(handleInstagramCallback.fulfilled, (state, action) => {
        const { 
          isAuthenticated, 
          userId, 
          instagramBusinessId, 
          instagramUserId, 
          username, 
          name, 
          authType, 
          connectedAt 
        } = action.payload;
        state.loading = false;
        state.isAuthenticated = isAuthenticated;
        state.userId = userId;
        state.instagramBusinessId = instagramBusinessId;
        state.instagramUserId = instagramUserId;
        state.username = username;
        state.name = name;
        state.authType = authType;
        state.connectedAt = connectedAt;
        state.error = null;
      })
      .addCase(handleInstagramCallback.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Instagram authentication failed';
      })
      
      // Init Business Auth
      .addCase(initInstagramBusinessAuth.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(initInstagramBusinessAuth.fulfilled, (state) => {
        state.loading = false;
        // Business auth URL is generated, user will be redirected
      })
      .addCase(initInstagramBusinessAuth.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to initialize Instagram Business authentication';
      })
      
      // Handle Business Callback
      .addCase(handleInstagramBusinessCallback.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(handleInstagramBusinessCallback.fulfilled, (state, action) => {
        const { 
          isAuthenticated, 
          userId, 
          instagramBusinessId, 
          instagramUserId, 
          username, 
          name, 
          authType, 
          connectedAt 
        } = action.payload;
        state.loading = false;
        state.isAuthenticated = isAuthenticated;
        state.userId = userId;
        state.instagramBusinessId = instagramBusinessId;
        state.instagramUserId = instagramUserId;
        state.username = username;
        state.name = name;
        state.authType = authType;
        state.connectedAt = connectedAt;
        state.error = null;
      })
      .addCase(handleInstagramBusinessCallback.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Instagram Business authentication failed';
      })
      
      // Get Auth Status
      .addCase(getInstagramAuthStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getInstagramAuthStatus.fulfilled, (state, action) => {
        const { 
          isAuthenticated, 
          userId, 
          instagramBusinessId, 
          instagramUserId, 
          username, 
          name, 
          authType, 
          connectedAt 
        } = action.payload;
        state.loading = false;
        state.isAuthenticated = isAuthenticated;
        state.userId = userId;
        state.instagramBusinessId = instagramBusinessId;
        state.instagramUserId = instagramUserId;
        state.username = username;
        state.name = name;
        state.authType = authType;
        state.connectedAt = connectedAt;
        state.error = null;
      })
      .addCase(getInstagramAuthStatus.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.userId = null;
        state.instagramBusinessId = null;
        state.instagramUserId = null;
        state.username = null;
        state.name = null;
        state.authType = null;
        state.connectedAt = null;
        state.error = action.payload ?? 'Failed to get Instagram authentication status';
      })
      
      // Refresh Tokens
      .addCase(refreshInstagramTokens.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(refreshInstagramTokens.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
        // Tokens are refreshed, user remains authenticated
      })
      .addCase(refreshInstagramTokens.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to refresh Instagram tokens';
        // Optionally, you might want to set isAuthenticated to false here
        // state.isAuthenticated = false;
      })
      
      // Get Account Info
      .addCase(getInstagramAccountInfo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getInstagramAccountInfo.fulfilled, (state, action) => {
        state.loading = false;
        const { username, name, instagramBusinessId, instagramUserId } = action.payload;
        state.username = username;
        state.name = name;
        state.instagramBusinessId = instagramBusinessId;
        state.instagramUserId = instagramUserId;
        state.error = null;
      })
      .addCase(getInstagramAccountInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to get Instagram account info';
      })
      
      // Request Data Deletion
      .addCase(requestDataDeletion.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(requestDataDeletion.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
        // Data deletion request submitted
      })
      .addCase(requestDataDeletion.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to request data deletion';
      })
      
      // Get Data Deletion Status
      .addCase(getDataDeletionStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getDataDeletionStatus.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
        // Data deletion status retrieved
      })
      .addCase(getDataDeletionStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to get data deletion status';
      });
  },
});

export const { clearInstagramError, resetInstagramAuth, setInstagramAuthData } = instagramAuthSlice.actions;
export default instagramAuthSlice.reducer;
