import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../lib/axiosInstance';
import { SHOPIFY_API } from '../../lib/apiRoutes';
import {
  ShopifyAuthResponse,
  ShopifyAuthPayload,
  ShopifyShopInfo,
} from '../../lib/types/shopify.types';

import type { AxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}

// ====================== SHOPIFY AUTH THUNKS ===================

/**
 * Initialize Shopify OAuth authentication
 * This will redirect the user to Shopify's OAuth page
 */
export const initShopifyAuth = createAsyncThunk<
  void,
  { shop: string; userId?: string },
  { rejectValue: string }
>('shopifyAuth/initAuth', async ({ shop, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shop };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.get(SHOPIFY_API.AUTH.INIT, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    // The backend should return a redirect URL or handle the redirect
    // This thunk is mainly for tracking the initiation
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to initialize Shopify authentication');
  }
});

/**
 * Handle Shopify OAuth callback
 * This is typically called after the user returns from Shopify OAuth
 */
export const handleShopifyCallback = createAsyncThunk<
  ShopifyAuthResponse,
  ShopifyAuthPayload,
  { rejectValue: string }
>('shopifyAuth/handleCallback', async ({ shop, code, state, hmac }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(SHOPIFY_API.AUTH.CALLBACK, {
      params: { shop, code, state, hmac },
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Shopify authentication failed');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Shopify authentication failed');
  }
});

/**
 * Get current Shopify authentication status
 */
export const getShopifyAuthStatus = createAsyncThunk<
  ShopifyAuthResponse,
  { userId?: string },
  { rejectValue: string }
>('shopifyAuth/getStatus', async ({ userId }, { rejectWithValue }) => {
  try {
    const params = userId ? { userId } : {};
    const response = await axiosInstance.get(SHOPIFY_API.AUTH.STATUS, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to get Shopify authentication status');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to get Shopify authentication status');
  }
});

/**
 * Refresh Shopify access tokens
 */
export const refreshShopifyTokens = createAsyncThunk<
  void,
  { shopId: string; userId?: string },
  { rejectValue: string }
>('shopifyAuth/refreshTokens', async ({ shopId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.post(SHOPIFY_API.AUTH.REFRESH, params, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (!response.data.success) {
      return rejectWithValue(response.data.message || 'Failed to refresh Shopify tokens');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to refresh Shopify tokens');
  }
});

/**
 * Disconnect Shopify store
 */
export const disconnectShopifyStore = createAsyncThunk<
  void,
  { shopId: string; userId?: string },
  { rejectValue: string }
>('shopifyAuth/disconnect', async ({ shopId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.delete(SHOPIFY_API.AUTH.DISCONNECT, {
      data: params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (!response.data.success) {
      return rejectWithValue(response.data.message || 'Failed to disconnect Shopify store');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to disconnect Shopify store');
  }
});

/**
 * Get Shopify shop information
 */
export const getShopifyShopInfo = createAsyncThunk<
  ShopifyShopInfo,
  { shopId: string; userId?: string },
  { rejectValue: string }
>('shopifyAuth/getShopInfo', async ({ shopId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.get(SHOPIFY_API.SHOP.INFO, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to get Shopify shop info');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to get Shopify shop info');
  }
});

/**
 * Test Shopify connection
 */
export const testShopifyConnection = createAsyncThunk<
  { success: boolean; message: string },
  { shopId: string; userId?: string },
  { rejectValue: string }
>('shopifyAuth/testConnection', async ({ shopId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.get(SHOPIFY_API.AUTH.TEST, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return {
        success: true,
        message: response.data.message || 'Connection test successful'
      };
    } else {
      return rejectWithValue(response.data.message || 'Connection test failed');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Connection test failed');
  }
});

/**
 * Get connected Shopify stores
 */
export const getConnectedShopifyStores = createAsyncThunk<
  Array<{
    id: string;
    shopDomain: string;
    shopName: string;
    connectedAt: string;
    status: string;
  }>,
  { userId?: string },
  { rejectValue: string }
>('shopifyAuth/getStores', async ({ userId }, { rejectWithValue }) => {
  try {
    const params = userId ? { userId } : {};
    const response = await axiosInstance.get(SHOPIFY_API.AUTH.STORES, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data.stores || [];
    } else {
      return rejectWithValue(response.data.message || 'Failed to get connected stores');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to get connected stores');
  }
});

/**
 * Switch active Shopify store
 */
export const switchShopifyStore = createAsyncThunk<
  ShopifyAuthResponse,
  { shopId: string; userId?: string },
  { rejectValue: string }
>('shopifyAuth/switchStore', async ({ shopId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.post(SHOPIFY_API.AUTH.SWITCH, params, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to switch Shopify store');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to switch Shopify store');
  }
});
