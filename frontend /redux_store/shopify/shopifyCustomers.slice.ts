import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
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
import {
  ShopifyCustomer,
  ShopifyCustomersState,
  ShopifyAddress,
} from '../../lib/types/shopify.types';

const initialState: ShopifyCustomersState = {
  customers: [],
  currentCustomer: null,
  totalCount: 0,
  loading: false,
  error: null,
  lastFetch: null,
  filters: {
    search: undefined,
    state: undefined,
    accepts_marketing: undefined,
  },
  pagination: {
    hasNext: false,
    hasPrevious: false,
    nextCursor: null,
    previousCursor: null,
  },
};

const shopifyCustomersSlice = createSlice({
  name: 'shopifyCustomers',
  initialState,
  reducers: {
    clearShopifyCustomersError: (state) => {
      state.error = null;
    },
    resetShopifyCustomers: (state) => {
      state.customers = [];
      state.currentCustomer = null;
      state.totalCount = 0;
      state.error = null;
      state.lastFetch = null;
      state.filters = {
        search: undefined,
        state: undefined,
        accepts_marketing: undefined,
      };
      state.pagination = {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      };
    },
    setShopifyCustomersFilters: (state, action: PayloadAction<Partial<typeof initialState.filters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearShopifyCustomersFilters: (state) => {
      state.filters = {
        search: undefined,
        state: undefined,
        accepts_marketing: undefined,
      };
    },
    setCurrentShopifyCustomer: (state, action: PayloadAction<ShopifyCustomer | null>) => {
      state.currentCustomer = action.payload;
    },
    updateShopifyCustomerInList: (state, action: PayloadAction<ShopifyCustomer>) => {
      const index = state.customers.findIndex(customer => customer.id === action.payload.id);
      if (index !== -1) {
        state.customers[index] = action.payload;
      }
      if (state.currentCustomer?.id === action.payload.id) {
        state.currentCustomer = action.payload;
      }
    },
    removeShopifyCustomerFromList: (state, action: PayloadAction<number>) => {
      state.customers = state.customers.filter(customer => customer.id !== action.payload);
      if (state.currentCustomer?.id === action.payload) {
        state.currentCustomer = null;
      }
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Customers
      .addCase(getShopifyCustomers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyCustomers.fulfilled, (state, action) => {
        state.loading = false;
        state.customers = action.payload.data;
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
      .addCase(getShopifyCustomers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch Shopify customers';
      })
      
      // Get Single Customer
      .addCase(getShopifyCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.currentCustomer = action.payload;
        state.error = null;
      })
      .addCase(getShopifyCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch Shopify customer';
      })
      
      // Create Customer
      .addCase(createShopifyCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createShopifyCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.customers.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(createShopifyCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to create Shopify customer';
      })
      
      // Update Customer
      .addCase(updateShopifyCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateShopifyCustomer.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.customers.findIndex(customer => customer.id === action.payload.id);
        if (index !== -1) {
          state.customers[index] = action.payload;
        }
        if (state.currentCustomer?.id === action.payload.id) {
          state.currentCustomer = action.payload;
        }
        state.error = null;
      })
      .addCase(updateShopifyCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update Shopify customer';
      })
      
      // Delete Customer
      .addCase(deleteShopifyCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteShopifyCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.customers = state.customers.filter(customer => customer.id !== action.payload);
        if (state.currentCustomer?.id === action.payload) {
          state.currentCustomer = null;
        }
        state.totalCount = Math.max(0, state.totalCount - 1);
        state.error = null;
      })
      .addCase(deleteShopifyCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to delete Shopify customer';
      })
      
      // Search Customers
      .addCase(searchShopifyCustomers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchShopifyCustomers.fulfilled, (state, action) => {
        state.loading = false;
        state.customers = action.payload.data;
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
      .addCase(searchShopifyCustomers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to search Shopify customers';
      })
      
      // Get Customer Orders
      .addCase(getShopifyCustomerOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyCustomerOrders.fulfilled, (state, action) => {
        state.loading = false;
        // Customer orders are typically stored separately or used for display
        state.error = null;
      })
      .addCase(getShopifyCustomerOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch customer orders';
      })
      
      // Get Customer Addresses
      .addCase(getShopifyCustomerAddresses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyCustomerAddresses.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentCustomer) {
          state.currentCustomer.addresses = action.payload;
        }
        state.error = null;
      })
      .addCase(getShopifyCustomerAddresses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch customer addresses';
      })
      
      // Create Customer Address
      .addCase(createShopifyCustomerAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createShopifyCustomerAddress.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentCustomer) {
          state.currentCustomer.addresses = state.currentCustomer.addresses || [];
          state.currentCustomer.addresses.push(action.payload);
        }
        state.error = null;
      })
      .addCase(createShopifyCustomerAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to create customer address';
      })
      
      // Update Customer Address
      .addCase(updateShopifyCustomerAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateShopifyCustomerAddress.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentCustomer && state.currentCustomer.addresses) {
          const index = state.currentCustomer.addresses.findIndex(address => address.id === action.payload.id);
          if (index !== -1) {
            state.currentCustomer.addresses[index] = action.payload;
          }
        }
        state.error = null;
      })
      .addCase(updateShopifyCustomerAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update customer address';
      })
      
      // Delete Customer Address
      .addCase(deleteShopifyCustomerAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteShopifyCustomerAddress.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentCustomer && state.currentCustomer.addresses) {
          state.currentCustomer.addresses = state.currentCustomer.addresses.filter(address => address.id !== action.payload);
        }
        state.error = null;
      })
      .addCase(deleteShopifyCustomerAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to delete customer address';
      })
      
      // Get Customer Analytics
      .addCase(getShopifyCustomerAnalytics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyCustomerAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        // Analytics data is typically stored separately or used for display
        state.error = null;
      })
      .addCase(getShopifyCustomerAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch customer analytics';
      })
      
      // Bulk Update Customers
      .addCase(bulkUpdateShopifyCustomers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(bulkUpdateShopifyCustomers.fulfilled, (state, action) => {
        state.loading = false;
        // Update customers in the list with the updated ones
        action.payload.forEach(updatedCustomer => {
          const index = state.customers.findIndex(customer => customer.id === updatedCustomer.id);
          if (index !== -1) {
            state.customers[index] = updatedCustomer;
          }
        });
        state.error = null;
      })
      .addCase(bulkUpdateShopifyCustomers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to bulk update customers';
      });
  },
});

export const {
  clearShopifyCustomersError,
  resetShopifyCustomers,
  setShopifyCustomersFilters,
  clearShopifyCustomersFilters,
  setCurrentShopifyCustomer,
  updateShopifyCustomerInList,
  removeShopifyCustomerFromList,
} = shopifyCustomersSlice.actions;

export default shopifyCustomersSlice.reducer;
