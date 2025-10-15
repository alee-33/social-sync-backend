import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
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
import {
  ShopifyOrder,
  ShopifyOrdersState,
} from '../../lib/types/shopify.types';

const initialState: ShopifyOrdersState = {
  orders: [],
  currentOrder: null,
  totalCount: 0,
  loading: false,
  error: null,
  lastFetch: null,
  filters: {
    status: undefined,
    financial_status: undefined,
    fulfillment_status: undefined,
    search: undefined,
  },
  pagination: {
    hasNext: false,
    hasPrevious: false,
    nextCursor: null,
    previousCursor: null,
  },
};

const shopifyOrdersSlice = createSlice({
  name: 'shopifyOrders',
  initialState,
  reducers: {
    clearShopifyOrdersError: (state) => {
      state.error = null;
    },
    resetShopifyOrders: (state) => {
      state.orders = [];
      state.currentOrder = null;
      state.totalCount = 0;
      state.error = null;
      state.lastFetch = null;
      state.filters = {
        status: undefined,
        financial_status: undefined,
        fulfillment_status: undefined,
        search: undefined,
      };
      state.pagination = {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      };
    },
    setShopifyOrdersFilters: (state, action: PayloadAction<Partial<typeof initialState.filters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearShopifyOrdersFilters: (state) => {
      state.filters = {
        status: undefined,
        financial_status: undefined,
        fulfillment_status: undefined,
        search: undefined,
      };
    },
    setCurrentShopifyOrder: (state, action: PayloadAction<ShopifyOrder | null>) => {
      state.currentOrder = action.payload;
    },
    updateShopifyOrderInList: (state, action: PayloadAction<ShopifyOrder>) => {
      const index = state.orders.findIndex(order => order.id === action.payload.id);
      if (index !== -1) {
        state.orders[index] = action.payload;
      }
      if (state.currentOrder?.id === action.payload.id) {
        state.currentOrder = action.payload;
      }
    },
    removeShopifyOrderFromList: (state, action: PayloadAction<number>) => {
      state.orders = state.orders.filter(order => order.id !== action.payload);
      if (state.currentOrder?.id === action.payload) {
        state.currentOrder = null;
      }
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Orders
      .addCase(getShopifyOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.data;
        state.totalCount = action.payload.count;
        state.pagination = {
          hasNext: action.payload.hasNext,
          hasPrevious: action.payload.hasPrevious,
          nextCursor: action.payload.nextCursor || null,
          previousCursor: action.payload.previousCursor || null,
        };
        state.lastFetch = new Date().toISOString();
        state.error = null;
      })
      .addCase(getShopifyOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch Shopify orders';
      })
      
      // Get Single Order
      .addCase(getShopifyOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
        state.error = null;
      })
      .addCase(getShopifyOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch Shopify order';
      })
      
      // Update Order
      .addCase(updateShopifyOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateShopifyOrder.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.orders.findIndex(order => order.id === action.payload.id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.currentOrder?.id === action.payload.id) {
          state.currentOrder = action.payload;
        }
        state.error = null;
      })
      .addCase(updateShopifyOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update Shopify order';
      })
      
      // Cancel Order
      .addCase(cancelShopifyOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelShopifyOrder.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.orders.findIndex(order => order.id === action.payload.id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.currentOrder?.id === action.payload.id) {
          state.currentOrder = action.payload;
        }
        state.error = null;
      })
      .addCase(cancelShopifyOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to cancel Shopify order';
      })
      
      // Fulfill Order
      .addCase(fulfillShopifyOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fulfillShopifyOrder.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.orders.findIndex(order => order.id === action.payload.id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.currentOrder?.id === action.payload.id) {
          state.currentOrder = action.payload;
        }
        state.error = null;
      })
      .addCase(fulfillShopifyOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fulfill Shopify order';
      })
      
      // Refund Order
      .addCase(refundShopifyOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(refundShopifyOrder.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.orders.findIndex(order => order.id === action.payload.id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.currentOrder?.id === action.payload.id) {
          state.currentOrder = action.payload;
        }
        state.error = null;
      })
      .addCase(refundShopifyOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to refund Shopify order';
      })
      
      // Search Orders
      .addCase(searchShopifyOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchShopifyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.data;
        state.totalCount = action.payload.count;
        state.pagination = {
          hasNext: action.payload.hasNext,
          hasPrevious: action.payload.hasPrevious,
          nextCursor: action.payload.nextCursor || null,
          previousCursor: action.payload.previousCursor || null,
        };
        state.lastFetch = new Date().toISOString();
        state.error = null;
      })
      .addCase(searchShopifyOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to search Shopify orders';
      })
      
      // Get Order Fulfillments
      .addCase(getShopifyOrderFulfillments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyOrderFulfillments.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentOrder) {
          state.currentOrder.fulfillments = action.payload;
        }
        state.error = null;
      })
      .addCase(getShopifyOrderFulfillments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch order fulfillments';
      })
      
      // Create Order Fulfillment
      .addCase(createShopifyOrderFulfillment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createShopifyOrderFulfillment.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentOrder) {
          state.currentOrder.fulfillments = state.currentOrder.fulfillments || [];
          state.currentOrder.fulfillments.push(action.payload);
        }
        state.error = null;
      })
      .addCase(createShopifyOrderFulfillment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to create order fulfillment';
      })
      
      // Update Order Fulfillment
      .addCase(updateShopifyOrderFulfillment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateShopifyOrderFulfillment.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentOrder && state.currentOrder.fulfillments) {
          const index = state.currentOrder.fulfillments.findIndex(fulfillment => fulfillment.id === action.payload.id);
          if (index !== -1) {
            state.currentOrder.fulfillments[index] = action.payload;
          }
        }
        state.error = null;
      })
      .addCase(updateShopifyOrderFulfillment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update order fulfillment';
      })
      
      // Cancel Order Fulfillment
      .addCase(cancelShopifyOrderFulfillment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelShopifyOrderFulfillment.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentOrder && state.currentOrder.fulfillments) {
          const index = state.currentOrder.fulfillments.findIndex(fulfillment => fulfillment.id === action.payload.id);
          if (index !== -1) {
            state.currentOrder.fulfillments[index] = action.payload;
          }
        }
        state.error = null;
      })
      .addCase(cancelShopifyOrderFulfillment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to cancel order fulfillment';
      })
      
      // Get Order Refunds
      .addCase(getShopifyOrderRefunds.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyOrderRefunds.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentOrder) {
          state.currentOrder.refunds = action.payload;
        }
        state.error = null;
      })
      .addCase(getShopifyOrderRefunds.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch order refunds';
      })
      
      // Create Order Refund
      .addCase(createShopifyOrderRefund.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createShopifyOrderRefund.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentOrder) {
          state.currentOrder.refunds = state.currentOrder.refunds || [];
          state.currentOrder.refunds.push(action.payload);
        }
        state.error = null;
      })
      .addCase(createShopifyOrderRefund.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to create order refund';
      })
      
      // Get Order Analytics
      .addCase(getShopifyOrderAnalytics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyOrderAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        // Analytics data is typically stored separately or used for display
        state.error = null;
      })
      .addCase(getShopifyOrderAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch order analytics';
      })
      
      // Bulk Update Orders
      .addCase(bulkUpdateShopifyOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(bulkUpdateShopifyOrders.fulfilled, (state, action) => {
        state.loading = false;
        // Update orders in the list with the updated ones
        action.payload.forEach(updatedOrder => {
          const index = state.orders.findIndex(order => order.id === updatedOrder.id);
          if (index !== -1) {
            state.orders[index] = updatedOrder;
          }
        });
        state.error = null;
      })
      .addCase(bulkUpdateShopifyOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to bulk update orders';
      });
  },
});

export const {
  clearShopifyOrdersError,
  resetShopifyOrders,
  setShopifyOrdersFilters,
  clearShopifyOrdersFilters,
  setCurrentShopifyOrder,
  updateShopifyOrderInList,
  removeShopifyOrderFromList,
} = shopifyOrdersSlice.actions;

export default shopifyOrdersSlice.reducer;
