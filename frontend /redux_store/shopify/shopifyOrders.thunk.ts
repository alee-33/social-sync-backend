import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../lib/axiosInstance';
import { SHOPIFY_API } from '../../lib/apiRoutes';
import {
  ShopifyOrder,
  ShopifyPaginatedResponse,
} from '../../lib/types/shopify.types';

import type { AxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}

// ====================== SHOPIFY ORDERS THUNKS ===================

/**
 * Get all Shopify orders
 */
export const getShopifyOrders = createAsyncThunk<
  ShopifyPaginatedResponse<ShopifyOrder>,
  {
    shopId: string;
    limit?: number;
    page?: number;
    status?: string;
    financial_status?: string;
    fulfillment_status?: string;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/getOrders', async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(SHOPIFY_API.ORDERS.LIST, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch orders');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch orders');
  }
});

/**
 * Get a single Shopify order by ID
 */
export const getShopifyOrder = createAsyncThunk<
  ShopifyOrder,
  {
    shopId: string;
    orderId: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/getOrder', async ({ shopId, orderId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.get(`${SHOPIFY_API.ORDERS.LIST}/${orderId}`, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch order');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch order');
  }
});

/**
 * Update a Shopify order
 */
export const updateShopifyOrder = createAsyncThunk<
  ShopifyOrder,
  {
    shopId: string;
    orderId: number;
    updates: Partial<ShopifyOrder>;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/updateOrder', async ({ shopId, orderId, updates, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.put(`${SHOPIFY_API.ORDERS.UPDATE}/${orderId}`, {
      ...params,
      order: updates,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to update order');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to update order');
  }
});

/**
 * Cancel a Shopify order
 */
export const cancelShopifyOrder = createAsyncThunk<
  ShopifyOrder,
  {
    shopId: string;
    orderId: number;
    reason?: string;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/cancelOrder', async ({ shopId, orderId, reason, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    if (reason) params.reason = reason;
    
    const response = await axiosInstance.post(`${SHOPIFY_API.ORDERS.CANCEL}/${orderId}`, params, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to cancel order');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to cancel order');
  }
});

/**
 * Fulfill a Shopify order
 */
export const fulfillShopifyOrder = createAsyncThunk<
  ShopifyOrder,
  {
    shopId: string;
    orderId: number;
    fulfillment: {
      tracking_company?: string;
      tracking_number?: string;
      notify_customer?: boolean;
      line_items?: Array<{
        id: number;
        quantity: number;
      }>;
    };
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/fulfillOrder', async ({ shopId, orderId, fulfillment, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.post(`${SHOPIFY_API.ORDERS.FULFILL}/${orderId}`, {
      ...params,
      fulfillment,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fulfill order');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fulfill order');
  }
});

/**
 * Refund a Shopify order
 */
export const refundShopifyOrder = createAsyncThunk<
  ShopifyOrder,
  {
    shopId: string;
    orderId: number;
    refund: {
      amount?: string;
      reason?: string;
      notify?: boolean;
      refund_line_items?: Array<{
        line_item_id: number;
        quantity: number;
      }>;
    };
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/refundOrder', async ({ shopId, orderId, refund, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.post(`${SHOPIFY_API.ORDERS.REFUND}/${orderId}`, {
      ...params,
      refund,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to refund order');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to refund order');
  }
});

/**
 * Search Shopify orders
 */
export const searchShopifyOrders = createAsyncThunk<
  ShopifyPaginatedResponse<ShopifyOrder>,
  {
    shopId: string;
    query: string;
    limit?: number;
    page?: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/searchOrders', async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(SHOPIFY_API.ORDERS.SEARCH, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to search orders');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to search orders');
  }
});

/**
 * Get order fulfillments
 */
export const getShopifyOrderFulfillments = createAsyncThunk<
  any[],
  {
    shopId: string;
    orderId: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/getFulfillments', async ({ shopId, orderId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.get(`${SHOPIFY_API.ORDERS.LIST}/${orderId}/fulfillments`, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch order fulfillments');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch order fulfillments');
  }
});

/**
 * Create order fulfillment
 */
export const createShopifyOrderFulfillment = createAsyncThunk<
  any,
  {
    shopId: string;
    orderId: number;
    fulfillment: any;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/createFulfillment', async ({ shopId, orderId, fulfillment, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.post(`${SHOPIFY_API.ORDERS.LIST}/${orderId}/fulfillments`, {
      ...params,
      fulfillment,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to create order fulfillment');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create order fulfillment');
  }
});

/**
 * Update order fulfillment
 */
export const updateShopifyOrderFulfillment = createAsyncThunk<
  any,
  {
    shopId: string;
    orderId: number;
    fulfillmentId: number;
    updates: any;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/updateFulfillment', async ({ shopId, orderId, fulfillmentId, updates, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.put(`${SHOPIFY_API.ORDERS.LIST}/${orderId}/fulfillments/${fulfillmentId}`, {
      ...params,
      fulfillment: updates,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to update order fulfillment');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to update order fulfillment');
  }
});

/**
 * Cancel order fulfillment
 */
export const cancelShopifyOrderFulfillment = createAsyncThunk<
  any,
  {
    shopId: string;
    orderId: number;
    fulfillmentId: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/cancelFulfillment', async ({ shopId, orderId, fulfillmentId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.post(`${SHOPIFY_API.ORDERS.LIST}/${orderId}/fulfillments/${fulfillmentId}/cancel`, params, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to cancel order fulfillment');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to cancel order fulfillment');
  }
});

/**
 * Get order refunds
 */
export const getShopifyOrderRefunds = createAsyncThunk<
  any[],
  {
    shopId: string;
    orderId: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/getRefunds', async ({ shopId, orderId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.get(`${SHOPIFY_API.ORDERS.LIST}/${orderId}/refunds`, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch order refunds');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch order refunds');
  }
});

/**
 * Create order refund
 */
export const createShopifyOrderRefund = createAsyncThunk<
  any,
  {
    shopId: string;
    orderId: number;
    refund: any;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/createRefund', async ({ shopId, orderId, refund, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.post(`${SHOPIFY_API.ORDERS.LIST}/${orderId}/refunds`, {
      ...params,
      refund,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to create order refund');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create order refund');
  }
});

/**
 * Get order analytics
 */
export const getShopifyOrderAnalytics = createAsyncThunk<
  any,
  {
    shopId: string;
    orderId?: number;
    dateRange?: {
      start: string;
      end: string;
    };
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/getAnalytics', async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(SHOPIFY_API.ORDERS.ANALYTICS, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch order analytics');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch order analytics');
  }
});

/**
 * Bulk update orders
 */
export const bulkUpdateShopifyOrders = createAsyncThunk<
  ShopifyOrder[],
  {
    shopId: string;
    updates: Array<{
      id: number;
      updates: Partial<ShopifyOrder>;
    }>;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyOrders/bulkUpdate', async ({ shopId, updates, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.put(SHOPIFY_API.ORDERS.BULK_UPDATE, {
      ...params,
      updates,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to bulk update orders');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to bulk update orders');
  }
});
