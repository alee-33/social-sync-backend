import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  initShopifyAuth,
  handleShopifyCallback,
  getShopifyAuthStatus,
  refreshShopifyTokens,
  disconnectShopifyStore,
  getShopifyShopInfo,
} from './shopifyAuth.thunk';
import { ShopifyAuthState, ShopifyAuthResponse } from '../../lib/types/shopify.types';

const initialState: ShopifyAuthState = {
  isAuthenticated: false,
  userId: null,
  shopId: null,
  shopDomain: null,
  shopName: null,
  accessToken: null,
  connectedAt: null,
  loading: false,
  error: null,
};

const shopifyAuthSlice = createSlice({
  name: 'shopifyAuth',
  initialState,
  reducers: {
    clearShopifyError: (state) => {
      state.error = null;
    },
    resetShopifyAuth: (state) => {
      state.isAuthenticated = false;
      state.userId = null;
      state.shopId = null;
      state.shopDomain = null;
      state.shopName = null;
      state.accessToken = null;
      state.connectedAt = null;
      state.error = null;
    },
    setShopifyAuthData: (state, action: PayloadAction<ShopifyAuthResponse>) => {
      const { isAuthenticated, userId, shopId, shopDomain, shopName, connectedAt } = action.payload;
      state.isAuthenticated = isAuthenticated;
      state.userId = userId;
      state.shopId = shopId;
      state.shopDomain = shopDomain;
      state.shopName = shopName;
      state.connectedAt = connectedAt;
    },
    setShopifyLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Init Auth
      .addCase(initShopifyAuth.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(initShopifyAuth.fulfilled, (state) => {
        state.loading = false;
        // Auth URL is generated, user will be redirected to Shopify
      })
      .addCase(initShopifyAuth.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to initialize Shopify authentication';
      })
      
      // Handle Callback
      .addCase(handleShopifyCallback.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(handleShopifyCallback.fulfilled, (state, action) => {
        const { isAuthenticated, userId, shopId, shopDomain, shopName, connectedAt } = action.payload;
        state.loading = false;
        state.isAuthenticated = isAuthenticated;
        state.userId = userId;
        state.shopId = shopId;
        state.shopDomain = shopDomain;
        state.shopName = shopName;
        state.connectedAt = connectedAt;
        state.error = null;
      })
      .addCase(handleShopifyCallback.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Shopify authentication failed';
      })
      
      // Get Auth Status
      .addCase(getShopifyAuthStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyAuthStatus.fulfilled, (state, action) => {
        const { isAuthenticated, userId, shopId, shopDomain, shopName, connectedAt } = action.payload;
        state.loading = false;
        state.isAuthenticated = isAuthenticated;
        state.userId = userId;
        state.shopId = shopId;
        state.shopDomain = shopDomain;
        state.shopName = shopName;
        state.connectedAt = connectedAt;
        state.error = null;
      })
      .addCase(getShopifyAuthStatus.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.userId = null;
        state.shopId = null;
        state.shopDomain = null;
        state.shopName = null;
        state.connectedAt = null;
        state.error = action.payload ?? 'Failed to get Shopify authentication status';
      })
      
      // Refresh Tokens
      .addCase(refreshShopifyTokens.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(refreshShopifyTokens.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
        // Tokens are refreshed, user remains authenticated
      })
      .addCase(refreshShopifyTokens.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to refresh Shopify tokens';
        // Optionally, you might want to set isAuthenticated to false here
        // state.isAuthenticated = false;
      })
      
      // Disconnect Store
      .addCase(disconnectShopifyStore.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(disconnectShopifyStore.fulfilled, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.userId = null;
        state.shopId = null;
        state.shopDomain = null;
        state.shopName = null;
        state.accessToken = null;
        state.connectedAt = null;
        state.error = null;
      })
      .addCase(disconnectShopifyStore.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to disconnect Shopify store';
      })
      
      // Get Shop Info
      .addCase(getShopifyShopInfo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyShopInfo.fulfilled, (state, action) => {
        state.loading = false;
        const { shopName, shopDomain } = action.payload;
        state.shopName = shopName;
        state.shopDomain = shopDomain;
        state.error = null;
      })
      .addCase(getShopifyShopInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to get Shopify shop info';
      });
  },
});

export const { 
  clearShopifyError, 
  resetShopifyAuth, 
  setShopifyAuthData, 
  setShopifyLoading 
} = shopifyAuthSlice.actions;

export default shopifyAuthSlice.reducer;
