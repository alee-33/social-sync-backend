import { ShopifyAccount, ShopifyOrder, ShopifyCustomerQuery } from '../../../shared/models/index.js';
import { shopifyService } from '../services/shopifyService.js';
import { auditService } from '../../../shared/services/auditService.js';

/**
 * Shopify Controller
 * Handles HTTP requests for Shopify integration
 */
class ShopifyController {
  /**
   * Connect a Shopify store
   */
  async connectStore(req, res) {
    try {
      const { userId } = req.user;
      const { shopDomain, accessToken } = req.body;

      // Validate input
      if (!shopDomain || !accessToken) {
        return res.status(400).json({
          success: false,
          message: 'Shop domain and access token are required'
        });
      }

      // Test connection first
      const connectionTest = await shopifyService.testConnection(shopDomain, accessToken);
      
      if (!connectionTest.success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to connect to Shopify store',
          error: connectionTest.error
        });
      }

      // Check if store already connected
      const existingAccount = await ShopifyAccount.findOne({ 
        userId, 
        shopDomain 
      });

      if (existingAccount) {
        return res.status(409).json({
          success: false,
          message: 'Store already connected'
        });
      }

      // Get shop information
      const shopInfo = await shopifyService.getShopInfo(shopDomain, accessToken);
      
      if (!shopInfo.success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to get shop information',
          error: shopInfo.error
        });
      }

      // Create Shopify account
      const shopifyAccount = new ShopifyAccount({
        userId,
        shopDomain,
        shopId: shopInfo.data.id.toString(),
        storeInfo: {
          name: shopInfo.data.name,
          email: shopInfo.data.email,
          currency: shopInfo.data.currency,
          timezone: shopInfo.data.timezone,
          domain: shopInfo.data.domain,
          planName: shopInfo.data.plan_name
        },
        encryptedAccessToken: accessToken
      });

      await shopifyAccount.save();

      // Audit log
      await auditService.log({
        userId,
        action: 'shopify_store_connected',
        resource: 'shopify_account',
        resourceId: shopifyAccount._id,
        details: {
          shopDomain,
          shopName: shopInfo.data.name
        }
      });

      res.status(201).json({
        success: true,
        message: 'Shopify store connected successfully',
        data: {
          id: shopifyAccount._id,
          shopDomain: shopifyAccount.shopDomain,
          storeName: shopifyAccount.storeInfo.name,
          connectionStatus: shopifyAccount.connectionStatus
        }
      });

    } catch (error) {
      console.error('Error connecting Shopify store:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  /**
   * Get connected stores
   */
  async getConnectedStores(req, res) {
    try {
      const { userId } = req.user;

      const stores = await ShopifyAccount.find({ userId })
        .select('-encryptedAccessToken')
        .sort({ 'audit.connectedAt': -1 });

      res.json({
        success: true,
        data: stores
      });

    } catch (error) {
      console.error('Error getting connected stores:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  /**
   * Disconnect a store
   */
  async disconnectStore(req, res) {
    try {
      const { userId } = req.user;
      const { storeId } = req.params;

      const store = await ShopifyAccount.findOne({ 
        _id: storeId, 
        userId 
      });

      if (!store) {
        return res.status(404).json({
          success: false,
          message: 'Store not found'
        });
      }

      // Update connection status
      await store.updateConnectionStatus('disconnected');

      // Audit log
      await auditService.log({
        userId,
        action: 'shopify_store_disconnected',
        resource: 'shopify_account',
        resourceId: store._id,
        details: {
          shopDomain: store.shopDomain,
          shopName: store.storeInfo.name
        }
      });

      res.json({
        success: true,
        message: 'Store disconnected successfully'
      });

    } catch (error) {
      console.error('Error disconnecting store:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  /**
   * Sync orders from Shopify
   */
  async syncOrders(req, res) {
    try {
      const { userId } = req.user;
      const { storeId } = req.params;

      const store = await ShopifyAccount.findOne({ 
        _id: storeId, 
        userId 
      });

      if (!store) {
        return res.status(404).json({
          success: false,
          message: 'Store not found'
        });
      }

      if (store.connectionStatus !== 'connected') {
        return res.status(400).json({
          success: false,
          message: 'Store is not connected'
        });
      }

      const accessToken = await store.getAccessToken();
      const syncResult = await shopifyService.syncOrders(
        userId, 
        store._id, 
        store.shopDomain, 
        accessToken
      );

      if (!syncResult.success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to sync orders',
          error: syncResult.error
        });
      }

      // Audit log
      await auditService.log({
        userId,
        action: 'shopify_orders_synced',
        resource: 'shopify_account',
        resourceId: store._id,
        details: {
          shopDomain: store.shopDomain,
          ordersSynced: syncResult.data.synced
        }
      });

      res.json({
        success: true,
        message: 'Orders synced successfully',
        data: syncResult.data
      });

    } catch (error) {
      console.error('Error syncing orders:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  /**
   * Get orders
   */
  async getOrders(req, res) {
    try {
      const { userId } = req.user;
      const { status, limit = 50, page = 1 } = req.query;

      const query = { userId };
      if (status && status !== 'all') {
        query['orderInfo.status'] = status;
      }

      const skip = (page - 1) * limit;
      
      const [orders, total] = await Promise.all([
        ShopifyOrder.find(query)
          .populate('shopifyAccountId', 'storeInfo.name shopDomain')
          .sort({ 'orderInfo.createdAt': -1 })
          .skip(skip)
          .limit(parseInt(limit)),
        ShopifyOrder.countDocuments(query)
      ]);

      res.json({
        success: true,
        data: {
          orders,
          pagination: {
            total,
            page: parseInt(page),
            limit: parseInt(limit),
            pages: Math.ceil(total / limit)
          }
        }
      });

    } catch (error) {
      console.error('Error getting orders:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  /**
   * Get orders needing attention
   */
  async getOrdersNeedingAttention(req, res) {
    try {
      const { userId } = req.user;

      const result = await shopifyService.getOrdersNeedingAttention(userId);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to get orders needing attention',
          error: result.error
        });
      }

      res.json({
        success: true,
        data: result.data
      });

    } catch (error) {
      console.error('Error getting orders needing attention:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  /**
   * Create customer query
   */
  async createCustomerQuery(req, res) {
    try {
      const { userId } = req.user;
      const { storeId } = req.params;
      const { customer, subject, message, category, priority } = req.body;

      // Validate input
      if (!customer?.email || !subject || !message) {
        return res.status(400).json({
          success: false,
          message: 'Customer email, subject, and message are required'
        });
      }

      const store = await ShopifyAccount.findOne({ 
        _id: storeId, 
        userId 
      });

      if (!store) {
        return res.status(404).json({
          success: false,
          message: 'Store not found'
        });
      }

      const result = await shopifyService.createCustomerQuery(
        userId,
        store._id,
        {
          customer,
          subject,
          message,
          category,
          priority
        }
      );

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to create customer query',
          error: result.error
        });
      }

      // Audit log
      await auditService.log({
        userId,
        action: 'customer_query_created',
        resource: 'shopify_customer_query',
        resourceId: result.data._id,
        details: {
          shopDomain: store.shopDomain,
          customerEmail: customer.email,
          subject
        }
      });

      res.status(201).json({
        success: true,
        message: 'Customer query created successfully',
        data: result.data
      });

    } catch (error) {
      console.error('Error creating customer query:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  /**
   * Get customer queries
   */
  async getCustomerQueries(req, res) {
    try {
      const { userId } = req.user;
      const { status, priority, limit = 50, page = 1 } = req.query;

      const query = { userId };
      if (status && status !== 'all') {
        query['queryInfo.status'] = status;
      }
      if (priority && priority !== 'all') {
        query['queryInfo.priority'] = priority;
      }

      const skip = (page - 1) * limit;
      
      const [queries, total] = await Promise.all([
        ShopifyCustomerQuery.find(query)
          .populate('shopifyAccountId', 'storeInfo.name shopDomain')
          .populate('orderId', 'orderNumber orderInfo.totalPrice orderInfo.currency')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit)),
        ShopifyCustomerQuery.countDocuments(query)
      ]);

      res.json({
        success: true,
        data: {
          queries,
          pagination: {
            total,
            page: parseInt(page),
            limit: parseInt(limit),
            pages: Math.ceil(total / limit)
          }
        }
      });

    } catch (error) {
      console.error('Error getting customer queries:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  /**
   * Get customer queries needing attention
   */
  async getCustomerQueriesNeedingAttention(req, res) {
    try {
      const { userId } = req.user;

      const result = await shopifyService.getCustomerQueriesNeedingAttention(userId);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to get customer queries needing attention',
          error: result.error
        });
      }

      res.json({
        success: true,
        data: result.data
      });

    } catch (error) {
      console.error('Error getting customer queries needing attention:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  /**
   * Get dashboard statistics
   */
  async getDashboardStats(req, res) {
    try {
      const { userId } = req.user;

      const result = await shopifyService.getDashboardStats(userId);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to get dashboard statistics',
          error: result.error
        });
      }

      res.json({
        success: true,
        data: result.data
      });

    } catch (error) {
      console.error('Error getting dashboard statistics:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
}

export const shopifyController = new ShopifyController();
