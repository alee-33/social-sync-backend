import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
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
import {
  ShopifyProduct,
  ShopifyProductsState,
  ShopifyProductVariant,
  ShopifyProductImage,
} from '../../lib/types/shopify.types';

const initialState: ShopifyProductsState = {
  products: [],
  currentProduct: null,
  totalCount: 0,
  loading: false,
  error: null,
  lastFetch: null,
  filters: {
    status: undefined,
    product_type: undefined,
    vendor: undefined,
    search: undefined,
  },
  pagination: {
    hasNext: false,
    hasPrevious: false,
    nextCursor: null,
    previousCursor: null,
  },
};

const shopifyProductsSlice = createSlice({
  name: 'shopifyProducts',
  initialState,
  reducers: {
    clearShopifyProductsError: (state) => {
      state.error = null;
    },
    resetShopifyProducts: (state) => {
      state.products = [];
      state.currentProduct = null;
      state.totalCount = 0;
      state.error = null;
      state.lastFetch = null;
      state.filters = {
        status: undefined,
        product_type: undefined,
        vendor: undefined,
        search: undefined,
      };
      state.pagination = {
        hasNext: false,
        hasPrevious: false,
        nextCursor: null,
        previousCursor: null,
      };
    },
    setShopifyProductsFilters: (state, action: PayloadAction<Partial<typeof initialState.filters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearShopifyProductsFilters: (state) => {
      state.filters = {
        status: undefined,
        product_type: undefined,
        vendor: undefined,
        search: undefined,
      };
    },
    setCurrentShopifyProduct: (state, action: PayloadAction<ShopifyProduct | null>) => {
      state.currentProduct = action.payload;
    },
    updateShopifyProductInList: (state, action: PayloadAction<ShopifyProduct>) => {
      const index = state.products.findIndex(product => product.id === action.payload.id);
      if (index !== -1) {
        state.products[index] = action.payload;
      }
      if (state.currentProduct?.id === action.payload.id) {
        state.currentProduct = action.payload;
      }
    },
    removeShopifyProductFromList: (state, action: PayloadAction<number>) => {
      state.products = state.products.filter(product => product.id !== action.payload);
      if (state.currentProduct?.id === action.payload) {
        state.currentProduct = null;
      }
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Products
      .addCase(getShopifyProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.data;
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
      .addCase(getShopifyProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch Shopify products';
      })
      
      // Get Single Product
      .addCase(getShopifyProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProduct = action.payload;
        state.error = null;
      })
      .addCase(getShopifyProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch Shopify product';
      })
      
      // Create Product
      .addCase(createShopifyProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createShopifyProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.products.unshift(action.payload);
        state.totalCount += 1;
        state.error = null;
      })
      .addCase(createShopifyProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to create Shopify product';
      })
      
      // Update Product
      .addCase(updateShopifyProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateShopifyProduct.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.products.findIndex(product => product.id === action.payload.id);
        if (index !== -1) {
          state.products[index] = action.payload;
        }
        if (state.currentProduct?.id === action.payload.id) {
          state.currentProduct = action.payload;
        }
        state.error = null;
      })
      .addCase(updateShopifyProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update Shopify product';
      })
      
      // Delete Product
      .addCase(deleteShopifyProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteShopifyProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.products = state.products.filter(product => product.id !== action.payload);
        if (state.currentProduct?.id === action.payload) {
          state.currentProduct = null;
        }
        state.totalCount = Math.max(0, state.totalCount - 1);
        state.error = null;
      })
      .addCase(deleteShopifyProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to delete Shopify product';
      })
      
      // Search Products
      .addCase(searchShopifyProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchShopifyProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.data;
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
      .addCase(searchShopifyProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to search Shopify products';
      })
      
      // Get Product Variants
      .addCase(getShopifyProductVariants.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyProductVariants.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentProduct) {
          state.currentProduct.variants = action.payload;
        }
        state.error = null;
      })
      .addCase(getShopifyProductVariants.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch product variants';
      })
      
      // Update Product Variant
      .addCase(updateShopifyProductVariant.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateShopifyProductVariant.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentProduct) {
          const index = state.currentProduct.variants.findIndex(variant => variant.id === action.payload.id);
          if (index !== -1) {
            state.currentProduct.variants[index] = action.payload;
          }
        }
        state.error = null;
      })
      .addCase(updateShopifyProductVariant.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update product variant';
      })
      
      // Get Product Images
      .addCase(getShopifyProductImages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyProductImages.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentProduct) {
          state.currentProduct.images = action.payload;
        }
        state.error = null;
      })
      .addCase(getShopifyProductImages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch product images';
      })
      
      // Upload Product Image
      .addCase(uploadShopifyProductImage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(uploadShopifyProductImage.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentProduct) {
          state.currentProduct.images.push(action.payload);
        }
        state.error = null;
      })
      .addCase(uploadShopifyProductImage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to upload product image';
      })
      
      // Delete Product Image
      .addCase(deleteShopifyProductImage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteShopifyProductImage.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentProduct) {
          state.currentProduct.images = state.currentProduct.images.filter(image => image.id !== action.payload);
        }
        state.error = null;
      })
      .addCase(deleteShopifyProductImage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to delete product image';
      })
      
      // Bulk Update Products
      .addCase(bulkUpdateShopifyProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(bulkUpdateShopifyProducts.fulfilled, (state, action) => {
        state.loading = false;
        // Update products in the list with the updated ones
        action.payload.forEach(updatedProduct => {
          const index = state.products.findIndex(product => product.id === updatedProduct.id);
          if (index !== -1) {
            state.products[index] = updatedProduct;
          }
        });
        state.error = null;
      })
      .addCase(bulkUpdateShopifyProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to bulk update products';
      })
      
      // Get Product Analytics
      .addCase(getShopifyProductAnalytics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShopifyProductAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        // Analytics data is typically stored separately or used for display
        state.error = null;
      })
      .addCase(getShopifyProductAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch product analytics';
      });
  },
});

export const {
  clearShopifyProductsError,
  resetShopifyProducts,
  setShopifyProductsFilters,
  clearShopifyProductsFilters,
  setCurrentShopifyProduct,
  updateShopifyProductInList,
  removeShopifyProductFromList,
} = shopifyProductsSlice.actions;

export default shopifyProductsSlice.reducer;
