import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../lib/axiosInstance';
import { SHOPIFY_API } from '../../lib/apiRoutes';
import {
  ShopifyCustomer,
  ShopifyPaginatedResponse,
  ShopifyAddress,
} from '../../lib/types/shopify.types';

import type { AxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}

// ====================== SHOPIFY CUSTOMERS THUNKS ===================

/**
 * Get all Shopify customers
 */
export const getShopifyCustomers = createAsyncThunk<
  ShopifyPaginatedResponse<ShopifyCustomer>,
  {
    shopId: string;
    limit?: number;
    page?: number;
    search?: string;
    state?: string;
    accepts_marketing?: boolean;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyCustomers/getCustomers', async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(SHOPIFY_API.CUSTOMERS.LIST, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch customers');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch customers');
  }
});

/**
 * Get a single Shopify customer by ID
 */
export const getShopifyCustomer = createAsyncThunk<
  ShopifyCustomer,
  {
    shopId: string;
    customerId: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyCustomers/getCustomer', async ({ shopId, customerId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.get(`${SHOPIFY_API.CUSTOMERS.LIST}/${customerId}`, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch customer');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch customer');
  }
});

/**
 * Create a new Shopify customer
 */
export const createShopifyCustomer = createAsyncThunk<
  ShopifyCustomer,
  {
    shopId: string;
    customer: Partial<ShopifyCustomer>;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyCustomers/createCustomer', async ({ shopId, customer, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.post(SHOPIFY_API.CUSTOMERS.CREATE, {
      ...params,
      customer,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to create customer');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create customer');
  }
});

/**
 * Update a Shopify customer
 */
export const updateShopifyCustomer = createAsyncThunk<
  ShopifyCustomer,
  {
    shopId: string;
    customerId: number;
    updates: Partial<ShopifyCustomer>;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyCustomers/updateCustomer', async ({ shopId, customerId, updates, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.put(`${SHOPIFY_API.CUSTOMERS.UPDATE}/${customerId}`, {
      ...params,
      customer: updates,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to update customer');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to update customer');
  }
});

/**
 * Delete a Shopify customer
 */
export const deleteShopifyCustomer = createAsyncThunk<
  number,
  {
    shopId: string;
    customerId: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyCustomers/deleteCustomer', async ({ shopId, customerId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.delete(`${SHOPIFY_API.CUSTOMERS.DELETE}/${customerId}`, {
      data: params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return customerId;
    } else {
      return rejectWithValue(response.data.message || 'Failed to delete customer');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to delete customer');
  }
});

/**
 * Search Shopify customers
 */
export const searchShopifyCustomers = createAsyncThunk<
  ShopifyPaginatedResponse<ShopifyCustomer>,
  {
    shopId: string;
    query: string;
    limit?: number;
    page?: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyCustomers/searchCustomers', async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(SHOPIFY_API.CUSTOMERS.SEARCH, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to search customers');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to search customers');
  }
});

/**
 * Get customer orders
 */
export const getShopifyCustomerOrders = createAsyncThunk<
  any[],
  {
    shopId: string;
    customerId: number;
    limit?: number;
    page?: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyCustomers/getOrders', async ({ shopId, customerId, limit, page, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    if (limit) params.limit = limit;
    if (page) params.page = page;
    
    const response = await axiosInstance.get(`${SHOPIFY_API.CUSTOMERS.LIST}/${customerId}/orders`, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch customer orders');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch customer orders');
  }
});

/**
 * Get customer addresses
 */
export const getShopifyCustomerAddresses = createAsyncThunk<
  ShopifyAddress[],
  {
    shopId: string;
    customerId: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyCustomers/getAddresses', async ({ shopId, customerId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.get(`${SHOPIFY_API.CUSTOMERS.LIST}/${customerId}/addresses`, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch customer addresses');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch customer addresses');
  }
});

/**
 * Create customer address
 */
export const createShopifyCustomerAddress = createAsyncThunk<
  ShopifyAddress,
  {
    shopId: string;
    customerId: number;
    address: Partial<ShopifyAddress>;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyCustomers/createAddress', async ({ shopId, customerId, address, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.post(`${SHOPIFY_API.CUSTOMERS.LIST}/${customerId}/addresses`, {
      ...params,
      address,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to create customer address');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create customer address');
  }
});

/**
 * Update customer address
 */
export const updateShopifyCustomerAddress = createAsyncThunk<
  ShopifyAddress,
  {
    shopId: string;
    customerId: number;
    addressId: number;
    updates: Partial<ShopifyAddress>;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyCustomers/updateAddress', async ({ shopId, customerId, addressId, updates, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.put(`${SHOPIFY_API.CUSTOMERS.LIST}/${customerId}/addresses/${addressId}`, {
      ...params,
      address: updates,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to update customer address');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to update customer address');
  }
});

/**
 * Delete customer address
 */
export const deleteShopifyCustomerAddress = createAsyncThunk<
  number,
  {
    shopId: string;
    customerId: number;
    addressId: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyCustomers/deleteAddress', async ({ shopId, customerId, addressId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.delete(`${SHOPIFY_API.CUSTOMERS.LIST}/${customerId}/addresses/${addressId}`, {
      data: params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return addressId;
    } else {
      return rejectWithValue(response.data.message || 'Failed to delete customer address');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to delete customer address');
  }
});

/**
 * Get customer analytics
 */
export const getShopifyCustomerAnalytics = createAsyncThunk<
  any,
  {
    shopId: string;
    customerId?: number;
    dateRange?: {
      start: string;
      end: string;
    };
    userId?: string;
  },
  { rejectValue: string }
>('shopifyCustomers/getAnalytics', async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(SHOPIFY_API.CUSTOMERS.ANALYTICS, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch customer analytics');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch customer analytics');
  }
});

/**
 * Bulk update customers
 */
export const bulkUpdateShopifyCustomers = createAsyncThunk<
  ShopifyCustomer[],
  {
    shopId: string;
    updates: Array<{
      id: number;
      updates: Partial<ShopifyCustomer>;
    }>;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyCustomers/bulkUpdate', async ({ shopId, updates, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.put(SHOPIFY_API.CUSTOMERS.BULK_UPDATE, {
      ...params,
      updates,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to bulk update customers');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to bulk update customers');
  }
});
