import { useDispatch, useSelector } from 'react-redux';
import { useCallback } from 'react';
import { RootState } from '../rootReducer';

// Import all Shopify actions
import {
  // Auth actions
  initShopifyAuth,
  handleShopifyCallback,
  getShopifyAuthStatus,
  refreshShopifyTokens,
  disconnectShopifyStore,
  getShopifyShopInfo,
  testShopifyConnection,
  getConnectedShopifyStores,
  switchShopifyStore,
  clearShopifyError,
  resetShopifyAuth,
  setShopifyAuthData,
  setShopifyLoading,
} from './shopifyAuth.slice';

import {
  // Products actions
  getShopifyProducts,
  getShopifyProduct,
  createShopifyProduct,
  updateShopifyProduct,
  deleteShopifyProduct,
  searchShopifyProducts,
  getShopifyProductVariants,
  updateShopifyProductVariant,
  getShopifyProductImages,
  uploadShopifyProductImage,
  deleteShopifyProductImage,
  bulkUpdateShopifyProducts,
  getShopifyProductAnalytics,
  clearShopifyProductsError,
  resetShopifyProducts,
  setShopifyProductsFilters,
  clearShopifyProductsFilters,
  setCurrentShopifyProduct,
  updateShopifyProductInList,
  removeShopifyProductFromList,
} from './shopifyProducts.slice';

import {
  // Orders actions
  getShopifyOrders,
  getShopifyOrder,
  updateShopifyOrder,
  cancelShopifyOrder,
  fulfillShopifyOrder,
  refundShopifyOrder,
  searchShopifyOrders,
  getShopifyOrderFulfillments,
  createShopifyOrderFulfillment,
  updateShopifyOrderFulfillment,
  cancelShopifyOrderFulfillment,
  getShopifyOrderRefunds,
  createShopifyOrderRefund,
  getShopifyOrderAnalytics,
  bulkUpdateShopifyOrders,
  clearShopifyOrdersError,
  resetShopifyOrders,
  setShopifyOrdersFilters,
  clearShopifyOrdersFilters,
  setCurrentShopifyOrder,
  updateShopifyOrderInList,
  removeShopifyOrderFromList,
} from './shopifyOrders.slice';

import {
  // Customers actions
  getShopifyCustomers,
  getShopifyCustomer,
  createShopifyCustomer,
  updateShopifyCustomer,
  deleteShopifyCustomer,
  searchShopifyCustomers,
  getShopifyCustomerOrders,
  getShopifyCustomerAddresses,
  createShopifyCustomerAddress,
  updateShopifyCustomerAddress,
  deleteShopifyCustomerAddress,
  getShopifyCustomerAnalytics,
  bulkUpdateShopifyCustomers,
  clearShopifyCustomersError,
  resetShopifyCustomers,
  setShopifyCustomersFilters,
  clearShopifyCustomersFilters,
  setCurrentShopifyCustomer,
  updateShopifyCustomerInList,
  removeShopifyCustomerFromList,
} from './shopifyCustomers.slice';

// ====================== SHOPIFY AUTH HOOKS ===================

/**
 * Hook for Shopify authentication state and actions
 */
export const useShopifyAuth = () => {
  const dispatch = useDispatch();
  const authState = useSelector((state: RootState) => state.shopifyAuth);

  const initAuth = useCallback((shop: string, userId?: string) => {
    return dispatch(initShopifyAuth({ shop, userId }));
  }, [dispatch]);

  const handleCallback = useCallback((payload: { shop: string; code?: string; state?: string; hmac?: string }) => {
    return dispatch(handleShopifyCallback(payload));
  }, [dispatch]);

  const getAuthStatus = useCallback((userId?: string) => {
    return dispatch(getShopifyAuthStatus({ userId }));
  }, [dispatch]);

  const refreshTokens = useCallback((shopId: string, userId?: string) => {
    return dispatch(refreshShopifyTokens({ shopId, userId }));
  }, [dispatch]);

  const disconnectStore = useCallback((shopId: string, userId?: string) => {
    return dispatch(disconnectShopifyStore({ shopId, userId }));
  }, [dispatch]);

  const getShopInfo = useCallback((shopId: string, userId?: string) => {
    return dispatch(getShopifyShopInfo({ shopId, userId }));
  }, [dispatch]);

  const testConnection = useCallback((shopId: string, userId?: string) => {
    return dispatch(testShopifyConnection({ shopId, userId }));
  }, [dispatch]);

  const getStores = useCallback((userId?: string) => {
    return dispatch(getConnectedShopifyStores({ userId }));
  }, [dispatch]);

  const switchStore = useCallback((shopId: string, userId?: string) => {
    return dispatch(switchShopifyStore({ shopId, userId }));
  }, [dispatch]);

  const clearError = useCallback(() => {
    dispatch(clearShopifyError());
  }, [dispatch]);

  const resetAuth = useCallback(() => {
    dispatch(resetShopifyAuth());
  }, [dispatch]);

  const setAuthData = useCallback((data: any) => {
    dispatch(setShopifyAuthData(data));
  }, [dispatch]);

  const setLoading = useCallback((loading: boolean) => {
    dispatch(setShopifyLoading(loading));
  }, [dispatch]);

  return {
    // State
    ...authState,
    
    // Actions
    initAuth,
    handleCallback,
    getAuthStatus,
    refreshTokens,
    disconnectStore,
    getShopInfo,
    testConnection,
    getStores,
    switchStore,
    clearError,
    resetAuth,
    setAuthData,
    setLoading,
  };
};

// ====================== SHOPIFY PRODUCTS HOOKS ===================

/**
 * Hook for Shopify products state and actions
 */
export const useShopifyProducts = () => {
  const dispatch = useDispatch();
  const productsState = useSelector((state: RootState) => state.shopifyProducts);

  const getProducts = useCallback((params: {
    shopId: string;
    limit?: number;
    page?: number;
    status?: string;
    product_type?: string;
    vendor?: string;
    userId?: string;
  }) => {
    return dispatch(getShopifyProducts(params));
  }, [dispatch]);

  const getProduct = useCallback((shopId: string, productId: number, userId?: string) => {
    return dispatch(getShopifyProduct({ shopId, productId, userId }));
  }, [dispatch]);

  const createProduct = useCallback((params: {
    shopId: string;
    product: any;
    userId?: string;
  }) => {
    return dispatch(createShopifyProduct(params));
  }, [dispatch]);

  const updateProduct = useCallback((params: {
    shopId: string;
    productId: number;
    updates: any;
    userId?: string;
  }) => {
    return dispatch(updateShopifyProduct(params));
  }, [dispatch]);

  const deleteProduct = useCallback((shopId: string, productId: number, userId?: string) => {
    return dispatch(deleteShopifyProduct({ shopId, productId, userId }));
  }, [dispatch]);

  const searchProducts = useCallback((params: {
    shopId: string;
    query: string;
    limit?: number;
    page?: number;
    userId?: string;
  }) => {
    return dispatch(searchShopifyProducts(params));
  }, [dispatch]);

  const getVariants = useCallback((shopId: string, productId: number, userId?: string) => {
    return dispatch(getShopifyProductVariants({ shopId, productId, userId }));
  }, [dispatch]);

  const updateVariant = useCallback((params: {
    shopId: string;
    productId: number;
    variantId: number;
    updates: any;
    userId?: string;
  }) => {
    return dispatch(updateShopifyProductVariant(params));
  }, [dispatch]);

  const getImages = useCallback((shopId: string, productId: number, userId?: string) => {
    return dispatch(getShopifyProductImages({ shopId, productId, userId }));
  }, [dispatch]);

  const uploadImage = useCallback((params: {
    shopId: string;
    productId: number;
    image: File | string;
    userId?: string;
  }) => {
    return dispatch(uploadShopifyProductImage(params));
  }, [dispatch]);

  const deleteImage = useCallback((shopId: string, productId: number, imageId: number, userId?: string) => {
    return dispatch(deleteShopifyProductImage({ shopId, productId, imageId, userId }));
  }, [dispatch]);

  const bulkUpdate = useCallback((params: {
    shopId: string;
    updates: Array<{ id: number; updates: any }>;
    userId?: string;
  }) => {
    return dispatch(bulkUpdateShopifyProducts(params));
  }, [dispatch]);

  const getAnalytics = useCallback((params: {
    shopId: string;
    productId?: number;
    dateRange?: { start: string; end: string };
    userId?: string;
  }) => {
    return dispatch(getShopifyProductAnalytics(params));
  }, [dispatch]);

  const clearError = useCallback(() => {
    dispatch(clearShopifyProductsError());
  }, [dispatch]);

  const reset = useCallback(() => {
    dispatch(resetShopifyProducts());
  }, [dispatch]);

  const setFilters = useCallback((filters: any) => {
    dispatch(setShopifyProductsFilters(filters));
  }, [dispatch]);

  const clearFilters = useCallback(() => {
    dispatch(clearShopifyProductsFilters());
  }, [dispatch]);

  const setCurrentProduct = useCallback((product: any) => {
    dispatch(setCurrentShopifyProduct(product));
  }, [dispatch]);

  const updateProductInList = useCallback((product: any) => {
    dispatch(updateShopifyProductInList(product));
  }, [dispatch]);

  const removeProductFromList = useCallback((productId: number) => {
    dispatch(removeShopifyProductFromList(productId));
  }, [dispatch]);

  return {
    // State
    ...productsState,
    
    // Actions
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    searchProducts,
    getVariants,
    updateVariant,
    getImages,
    uploadImage,
    deleteImage,
    bulkUpdate,
    getAnalytics,
    clearError,
    reset,
    setFilters,
    clearFilters,
    setCurrentProduct,
    updateProductInList,
    removeProductFromList,
  };
};

// ====================== SHOPIFY ORDERS HOOKS ===================

/**
 * Hook for Shopify orders state and actions
 */
export const useShopifyOrders = () => {
  const dispatch = useDispatch();
  const ordersState = useSelector((state: RootState) => state.shopifyOrders);

  const getOrders = useCallback((params: {
    shopId: string;
    limit?: number;
    page?: number;
    status?: string;
    financial_status?: string;
    fulfillment_status?: string;
    userId?: string;
  }) => {
    return dispatch(getShopifyOrders(params));
  }, [dispatch]);

  const getOrder = useCallback((shopId: string, orderId: number, userId?: string) => {
    return dispatch(getShopifyOrder({ shopId, orderId, userId }));
  }, [dispatch]);

  const updateOrder = useCallback((params: {
    shopId: string;
    orderId: number;
    updates: any;
    userId?: string;
  }) => {
    return dispatch(updateShopifyOrder(params));
  }, [dispatch]);

  const cancelOrder = useCallback((shopId: string, orderId: number, reason?: string, userId?: string) => {
    return dispatch(cancelShopifyOrder({ shopId, orderId, reason, userId }));
  }, [dispatch]);

  const fulfillOrder = useCallback((params: {
    shopId: string;
    orderId: number;
    fulfillment: any;
    userId?: string;
  }) => {
    return dispatch(fulfillShopifyOrder(params));
  }, [dispatch]);

  const refundOrder = useCallback((params: {
    shopId: string;
    orderId: number;
    refund: any;
    userId?: string;
  }) => {
    return dispatch(refundShopifyOrder(params));
  }, [dispatch]);

  const searchOrders = useCallback((params: {
    shopId: string;
    query: string;
    limit?: number;
    page?: number;
    userId?: string;
  }) => {
    return dispatch(searchShopifyOrders(params));
  }, [dispatch]);

  const getFulfillments = useCallback((shopId: string, orderId: number, userId?: string) => {
    return dispatch(getShopifyOrderFulfillments({ shopId, orderId, userId }));
  }, [dispatch]);

  const createFulfillment = useCallback((params: {
    shopId: string;
    orderId: number;
    fulfillment: any;
    userId?: string;
  }) => {
    return dispatch(createShopifyOrderFulfillment(params));
  }, [dispatch]);

  const updateFulfillment = useCallback((params: {
    shopId: string;
    orderId: number;
    fulfillmentId: number;
    updates: any;
    userId?: string;
  }) => {
    return dispatch(updateShopifyOrderFulfillment(params));
  }, [dispatch]);

  const cancelFulfillment = useCallback((shopId: string, orderId: number, fulfillmentId: number, userId?: string) => {
    return dispatch(cancelShopifyOrderFulfillment({ shopId, orderId, fulfillmentId, userId }));
  }, [dispatch]);

  const getRefunds = useCallback((shopId: string, orderId: number, userId?: string) => {
    return dispatch(getShopifyOrderRefunds({ shopId, orderId, userId }));
  }, [dispatch]);

  const createRefund = useCallback((params: {
    shopId: string;
    orderId: number;
    refund: any;
    userId?: string;
  }) => {
    return dispatch(createShopifyOrderRefund(params));
  }, [dispatch]);

  const getAnalytics = useCallback((params: {
    shopId: string;
    orderId?: number;
    dateRange?: { start: string; end: string };
    userId?: string;
  }) => {
    return dispatch(getShopifyOrderAnalytics(params));
  }, [dispatch]);

  const bulkUpdate = useCallback((params: {
    shopId: string;
    updates: Array<{ id: number; updates: any }>;
    userId?: string;
  }) => {
    return dispatch(bulkUpdateShopifyOrders(params));
  }, [dispatch]);

  const clearError = useCallback(() => {
    dispatch(clearShopifyOrdersError());
  }, [dispatch]);

  const reset = useCallback(() => {
    dispatch(resetShopifyOrders());
  }, [dispatch]);

  const setFilters = useCallback((filters: any) => {
    dispatch(setShopifyOrdersFilters(filters));
  }, [dispatch]);

  const clearFilters = useCallback(() => {
    dispatch(clearShopifyOrdersFilters());
  }, [dispatch]);

  const setCurrentOrder = useCallback((order: any) => {
    dispatch(setCurrentShopifyOrder(order));
  }, [dispatch]);

  const updateOrderInList = useCallback((order: any) => {
    dispatch(updateShopifyOrderInList(order));
  }, [dispatch]);

  const removeOrderFromList = useCallback((orderId: number) => {
    dispatch(removeShopifyOrderFromList(orderId));
  }, [dispatch]);

  return {
    // State
    ...ordersState,
    
    // Actions
    getOrders,
    getOrder,
    updateOrder,
    cancelOrder,
    fulfillOrder,
    refundOrder,
    searchOrders,
    getFulfillments,
    createFulfillment,
    updateFulfillment,
    cancelFulfillment,
    getRefunds,
    createRefund,
    getAnalytics,
    bulkUpdate,
    clearError,
    reset,
    setFilters,
    clearFilters,
    setCurrentOrder,
    updateOrderInList,
    removeOrderFromList,
  };
};

// ====================== SHOPIFY CUSTOMERS HOOKS ===================

/**
 * Hook for Shopify customers state and actions
 */
export const useShopifyCustomers = () => {
  const dispatch = useDispatch();
  const customersState = useSelector((state: RootState) => state.shopifyCustomers);

  const getCustomers = useCallback((params: {
    shopId: string;
    limit?: number;
    page?: number;
    search?: string;
    state?: string;
    accepts_marketing?: boolean;
    userId?: string;
  }) => {
    return dispatch(getShopifyCustomers(params));
  }, [dispatch]);

  const getCustomer = useCallback((shopId: string, customerId: number, userId?: string) => {
    return dispatch(getShopifyCustomer({ shopId, customerId, userId }));
  }, [dispatch]);

  const createCustomer = useCallback((params: {
    shopId: string;
    customer: any;
    userId?: string;
  }) => {
    return dispatch(createShopifyCustomer(params));
  }, [dispatch]);

  const updateCustomer = useCallback((params: {
    shopId: string;
    customerId: number;
    updates: any;
    userId?: string;
  }) => {
    return dispatch(updateShopifyCustomer(params));
  }, [dispatch]);

  const deleteCustomer = useCallback((shopId: string, customerId: number, userId?: string) => {
    return dispatch(deleteShopifyCustomer({ shopId, customerId, userId }));
  }, [dispatch]);

  const searchCustomers = useCallback((params: {
    shopId: string;
    query: string;
    limit?: number;
    page?: number;
    userId?: string;
  }) => {
    return dispatch(searchShopifyCustomers(params));
  }, [dispatch]);

  const getCustomerOrders = useCallback((params: {
    shopId: string;
    customerId: number;
    limit?: number;
    page?: number;
    userId?: string;
  }) => {
    return dispatch(getShopifyCustomerOrders(params));
  }, [dispatch]);

  const getAddresses = useCallback((shopId: string, customerId: number, userId?: string) => {
    return dispatch(getShopifyCustomerAddresses({ shopId, customerId, userId }));
  }, [dispatch]);

  const createAddress = useCallback((params: {
    shopId: string;
    customerId: number;
    address: any;
    userId?: string;
  }) => {
    return dispatch(createShopifyCustomerAddress(params));
  }, [dispatch]);

  const updateAddress = useCallback((params: {
    shopId: string;
    customerId: number;
    addressId: number;
    updates: any;
    userId?: string;
  }) => {
    return dispatch(updateShopifyCustomerAddress(params));
  }, [dispatch]);

  const deleteAddress = useCallback((shopId: string, customerId: number, addressId: number, userId?: string) => {
    return dispatch(deleteShopifyCustomerAddress({ shopId, customerId, addressId, userId }));
  }, [dispatch]);

  const getAnalytics = useCallback((params: {
    shopId: string;
    customerId?: number;
    dateRange?: { start: string; end: string };
    userId?: string;
  }) => {
    return dispatch(getShopifyCustomerAnalytics(params));
  }, [dispatch]);

  const bulkUpdate = useCallback((params: {
    shopId: string;
    updates: Array<{ id: number; updates: any }>;
    userId?: string;
  }) => {
    return dispatch(bulkUpdateShopifyCustomers(params));
  }, [dispatch]);

  const clearError = useCallback(() => {
    dispatch(clearShopifyCustomersError());
  }, [dispatch]);

  const reset = useCallback(() => {
    dispatch(resetShopifyCustomers());
  }, [dispatch]);

  const setFilters = useCallback((filters: any) => {
    dispatch(setShopifyCustomersFilters(filters));
  }, [dispatch]);

  const clearFilters = useCallback(() => {
    dispatch(clearShopifyCustomersFilters());
  }, [dispatch]);

  const setCurrentCustomer = useCallback((customer: any) => {
    dispatch(setCurrentShopifyCustomer(customer));
  }, [dispatch]);

  const updateCustomerInList = useCallback((customer: any) => {
    dispatch(updateShopifyCustomerInList(customer));
  }, [dispatch]);

  const removeCustomerFromList = useCallback((customerId: number) => {
    dispatch(removeShopifyCustomerFromList(customerId));
  }, [dispatch]);

  return {
    // State
    ...customersState,
    
    // Actions
    getCustomers,
    getCustomer,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    searchCustomers,
    getCustomerOrders,
    getAddresses,
    createAddress,
    updateAddress,
    deleteAddress,
    getAnalytics,
    bulkUpdate,
    clearError,
    reset,
    setFilters,
    clearFilters,
    setCurrentCustomer,
    updateCustomerInList,
    removeCustomerFromList,
  };
};

// ====================== COMBINED SHOPIFY HOOK ===================

/**
 * Combined hook for all Shopify functionality
 */
export const useShopify = () => {
  const auth = useShopifyAuth();
  const products = useShopifyProducts();
  const orders = useShopifyOrders();
  const customers = useShopifyCustomers();

  return {
    auth,
    products,
    orders,
    customers,
  };
};
