import express from 'express';
import { ShopifyAccount } from '../../../shared/models/index.js';
import { shopifyService } from '../services/shopifyService.js';

const router = express.Router();

/**
 * Test endpoint to check connected Shopify stores
 * GET /api/v1/shopify/test/stores
 */
router.get('/stores', async (req, res) => {
  try {
    const stores = await ShopifyAccount.find({ connectionStatus: 'connected' })
      .select('-encryptedAccessToken')
      .sort({ 'audit.connectedAt': -1 });

    res.json({
      success: true,
      message: 'Connected Shopify stores',
      data: {
        count: stores.length,
        stores: stores.map(store => ({
          id: store._id,
          shopDomain: store.shopDomain,
          shopId: store.shopId,
          storeName: store.storeInfo?.name || 'Unknown',
          connectionStatus: store.connectionStatus,
          connectedAt: store.audit.connectedAt,
          lastSync: store.lastSync
        }))
      }
    });
  } catch (error) {
    console.error('Error fetching stores:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stores',
      error: error.message
    });
  }
});

/**
 * Test endpoint to get products from a specific store
 * GET /api/v1/shopify/test/products/:storeId
 */
router.get('/products/:storeId', async (req, res) => {
  try {
    const { storeId } = req.params;
    
    const store = await ShopifyAccount.findById(storeId);
    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    // Get products from Shopify
    const products = await shopifyService.getProducts(store.shopDomain, store.encryptedAccessToken);
    
    res.json({
      success: true,
      message: `Products from ${store.shopDomain}`,
      data: {
        store: {
          id: store._id,
          shopDomain: store.shopDomain,
          storeName: store.storeInfo?.name
        },
        products: products.data || [],
        count: products.data?.length || 0
      }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message
    });
  }
});

/**
 * Test endpoint to get orders from a specific store
 * GET /api/v1/shopify/test/orders/:storeId
 */
router.get('/orders/:storeId', async (req, res) => {
  try {
    const { storeId } = req.params;
    
    const store = await ShopifyAccount.findById(storeId);
    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    // Get orders from Shopify
    const orders = await shopifyService.getRecentOrders(store.shopDomain, store.encryptedAccessToken);
    
    res.json({
      success: true,
      message: `Orders from ${store.shopDomain}`,
      data: {
        store: {
          id: store._id,
          shopDomain: store.shopDomain,
          storeName: store.storeInfo?.name
        },
        orders: orders.data || [],
        count: orders.data?.length || 0
      }
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message
    });
  }
});

/**
 * Test endpoint to get shop info
 * GET /api/v1/shopify/test/shop/:storeId
 */
router.get('/shop/:storeId', async (req, res) => {
  try {
    const { storeId } = req.params;
    
    const store = await ShopifyAccount.findById(storeId);
    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    // Get shop info from Shopify
    const shopInfo = await shopifyService.getShopInfo(store.shopDomain, store.encryptedAccessToken);
    
    res.json({
      success: true,
      message: `Shop info for ${store.shopDomain}`,
      data: {
        store: {
          id: store._id,
          shopDomain: store.shopDomain
        },
        shopInfo: shopInfo.data || {}
      }
    });
  } catch (error) {
    console.error('Error fetching shop info:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch shop info',
      error: error.message
    });
  }
});

export default router;
