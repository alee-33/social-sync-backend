// ====================== SHOPIFY MODULE EXPORTS ===================

// Slices
export { default as shopifyAuthReducer } from './shopifyAuth.slice';
export { default as shopifyProductsReducer } from './shopifyProducts.slice';
export { default as shopifyOrdersReducer } from './shopifyOrders.slice';
export { default as shopifyCustomersReducer } from './shopifyCustomers.slice';

// Actions
export {
  clearShopifyError,
  resetShopifyAuth,
  setShopifyAuthData,
  setShopifyLoading,
} from './shopifyAuth.slice';

export {
  clearShopifyProductsError,
  resetShopifyProducts,
  setShopifyProductsFilters,
  clearShopifyProductsFilters,
  setCurrentShopifyProduct,
  updateShopifyProductInList,
  removeShopifyProductFromList,
} from './shopifyProducts.slice';

export {
  clearShopifyOrdersError,
  resetShopifyOrders,
  setShopifyOrdersFilters,
  clearShopifyOrdersFilters,
  setCurrentShopifyOrder,
  updateShopifyOrderInList,
  removeShopifyOrderFromList,
} from './shopifyOrders.slice';

export {
  clearShopifyCustomersError,
  resetShopifyCustomers,
  setShopifyCustomersFilters,
  clearShopifyCustomersFilters,
  setCurrentShopifyCustomer,
  updateShopifyCustomerInList,
  removeShopifyCustomerFromList,
} from './shopifyCustomers.slice';

// Thunks
export {
  initShopifyAuth,
  handleShopifyCallback,
  getShopifyAuthStatus,
  refreshShopifyTokens,
  disconnectShopifyStore,
  getShopifyShopInfo,
  testShopifyConnection,
  getConnectedShopifyStores,
  switchShopifyStore,
} from './shopifyAuth.thunk';

export {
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
} from './shopifyProducts.thunk';

export {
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
} from './shopifyOrders.thunk';

export {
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
} from './shopifyCustomers.thunk';

// Hooks
export {
  useShopifyAuth,
  useShopifyProducts,
  useShopifyOrders,
  useShopifyCustomers,
  useShopify,
} from './shopify.hooks';

// Types
export type {
  ShopifyAuthState,
  ShopifyAuthResponse,
  ShopifyAuthPayload,
  ShopifyProduct,
  ShopifyProductVariant,
  ShopifyProductOption,
  ShopifyProductImage,
  ShopifyProductsState,
  ShopifyOrder,
  ShopifyLineItem,
  ShopifyOrdersState,
  ShopifyCustomer,
  ShopifyAddress,
  ShopifyCustomersState,
  ShopifyShopInfo,
  ShopifyDashboardStats,
  ShopifyLoadingState,
  ShopifyError,
  ShopifyApiResponse,
  ShopifyPaginatedResponse,
  ShopifyWebhook,
  ShopifyAppInstallation,
  ShopifyAnalytics,
} from '../../lib/types/shopify.types';
