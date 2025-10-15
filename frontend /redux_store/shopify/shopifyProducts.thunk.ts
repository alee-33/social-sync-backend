import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../lib/axiosInstance';
import { SHOPIFY_API } from '../../lib/apiRoutes';
import {
  ShopifyProduct,
  ShopifyProductVariant,
  ShopifyProductImage,
  ShopifyPaginatedResponse,
} from '../../lib/types/shopify.types';

import type { AxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  suppressToast?: boolean;
  _retry?: boolean;
}

// ====================== SHOPIFY PRODUCTS THUNKS ===================

/**
 * Get all Shopify products
 */
export const getShopifyProducts = createAsyncThunk<
  ShopifyPaginatedResponse<ShopifyProduct>,
  {
    shopId: string;
    limit?: number;
    page?: number;
    status?: string;
    product_type?: string;
    vendor?: string;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyProducts/getProducts', async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(SHOPIFY_API.PRODUCTS.LIST, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch products');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch products');
  }
});

/**
 * Get a single Shopify product by ID
 */
export const getShopifyProduct = createAsyncThunk<
  ShopifyProduct,
  {
    shopId: string;
    productId: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyProducts/getProduct', async ({ shopId, productId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId, productId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.get(`${SHOPIFY_API.PRODUCTS.LIST}/${productId}`, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch product');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch product');
  }
});

/**
 * Create a new Shopify product
 */
export const createShopifyProduct = createAsyncThunk<
  ShopifyProduct,
  {
    shopId: string;
    product: Partial<ShopifyProduct>;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyProducts/createProduct', async ({ shopId, product, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.post(SHOPIFY_API.PRODUCTS.CREATE, {
      ...params,
      product,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to create product');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create product');
  }
});

/**
 * Update a Shopify product
 */
export const updateShopifyProduct = createAsyncThunk<
  ShopifyProduct,
  {
    shopId: string;
    productId: number;
    updates: Partial<ShopifyProduct>;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyProducts/updateProduct', async ({ shopId, productId, updates, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.put(`${SHOPIFY_API.PRODUCTS.UPDATE}/${productId}`, {
      ...params,
      product: updates,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to update product');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to update product');
  }
});

/**
 * Delete a Shopify product
 */
export const deleteShopifyProduct = createAsyncThunk<
  number,
  {
    shopId: string;
    productId: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyProducts/deleteProduct', async ({ shopId, productId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.delete(`${SHOPIFY_API.PRODUCTS.DELETE}/${productId}`, {
      data: params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return productId;
    } else {
      return rejectWithValue(response.data.message || 'Failed to delete product');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to delete product');
  }
});

/**
 * Search Shopify products
 */
export const searchShopifyProducts = createAsyncThunk<
  ShopifyPaginatedResponse<ShopifyProduct>,
  {
    shopId: string;
    query: string;
    limit?: number;
    page?: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyProducts/searchProducts', async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(SHOPIFY_API.PRODUCTS.SEARCH, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to search products');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to search products');
  }
});

/**
 * Get product variants
 */
export const getShopifyProductVariants = createAsyncThunk<
  ShopifyProductVariant[],
  {
    shopId: string;
    productId: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyProducts/getVariants', async ({ shopId, productId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.get(`${SHOPIFY_API.PRODUCTS.LIST}/${productId}/variants`, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch product variants');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch product variants');
  }
});

/**
 * Update product variant
 */
export const updateShopifyProductVariant = createAsyncThunk<
  ShopifyProductVariant,
  {
    shopId: string;
    productId: number;
    variantId: number;
    updates: Partial<ShopifyProductVariant>;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyProducts/updateVariant', async ({ shopId, productId, variantId, updates, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.put(`${SHOPIFY_API.PRODUCTS.LIST}/${productId}/variants/${variantId}`, {
      ...params,
      variant: updates,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to update product variant');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to update product variant');
  }
});

/**
 * Get product images
 */
export const getShopifyProductImages = createAsyncThunk<
  ShopifyProductImage[],
  {
    shopId: string;
    productId: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyProducts/getImages', async ({ shopId, productId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.get(`${SHOPIFY_API.PRODUCTS.LIST}/${productId}/images`, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch product images');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch product images');
  }
});

/**
 * Upload product image
 */
export const uploadShopifyProductImage = createAsyncThunk<
  ShopifyProductImage,
  {
    shopId: string;
    productId: number;
    image: File | string; // File for upload or URL for existing image
    userId?: string;
  },
  { rejectValue: string }
>('shopifyProducts/uploadImage', async ({ shopId, productId, image, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const formData = new FormData();
    formData.append('image', image);
    Object.keys(params).forEach(key => {
      formData.append(key, params[key]);
    });
    
    const response = await axiosInstance.post(`${SHOPIFY_API.PRODUCTS.LIST}/${productId}/images`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to upload product image');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to upload product image');
  }
});

/**
 * Delete product image
 */
export const deleteShopifyProductImage = createAsyncThunk<
  number,
  {
    shopId: string;
    productId: number;
    imageId: number;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyProducts/deleteImage', async ({ shopId, productId, imageId, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.delete(`${SHOPIFY_API.PRODUCTS.LIST}/${productId}/images/${imageId}`, {
      data: params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return imageId;
    } else {
      return rejectWithValue(response.data.message || 'Failed to delete product image');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to delete product image');
  }
});

/**
 * Bulk update products
 */
export const bulkUpdateShopifyProducts = createAsyncThunk<
  ShopifyProduct[],
  {
    shopId: string;
    updates: Array<{
      id: number;
      updates: Partial<ShopifyProduct>;
    }>;
    userId?: string;
  },
  { rejectValue: string }
>('shopifyProducts/bulkUpdate', async ({ shopId, updates, userId }, { rejectWithValue }) => {
  try {
    const params: any = { shopId };
    if (userId) params.userId = userId;
    
    const response = await axiosInstance.put(SHOPIFY_API.PRODUCTS.BULK_UPDATE, {
      ...params,
      updates,
    }, {
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to bulk update products');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to bulk update products');
  }
});

/**
 * Get product analytics
 */
export const getShopifyProductAnalytics = createAsyncThunk<
  any,
  {
    shopId: string;
    productId?: number;
    dateRange?: {
      start: string;
      end: string;
    };
    userId?: string;
  },
  { rejectValue: string }
>('shopifyProducts/getAnalytics', async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(SHOPIFY_API.PRODUCTS.ANALYTICS, {
      params,
      suppressToast: true,
    } as CustomAxiosRequestConfig);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch product analytics');
    }
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch product analytics');
  }
});
