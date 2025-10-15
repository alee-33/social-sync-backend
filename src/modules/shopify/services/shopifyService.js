import axios from 'axios';
import { ShopifyAccount, ShopifyOrder, ShopifyCustomerQuery } from '../../../shared/models/index.js';

/**
 * Shopify Service
 * Handles all Shopify API interactions and data management
 */
class ShopifyService {
  constructor() {
    this.baseURL = 'https://{shop}.myshopify.com/admin/api/2023-10';
    this.timeout = 10000;
  }

  /**
   * Create Shopify API client for a specific shop
   */
  async createApiClient(shopDomain, accessToken) {
    const baseURL = this.baseURL.replace('{shop}', shopDomain.replace('.myshopify.com', ''));
    
    return axios.create({
      baseURL,
      timeout: this.timeout,
      headers: {
        'X-Shopify-Access-Token': accessToken,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
  }

  /**
   * Test connection to Shopify store
   */
  async testConnection(shopDomain, accessToken) {
    try {
      const client = await this.createApiClient(shopDomain, accessToken);
      const response = await client.get('/shop.json');
      
      return {
        success: true,
        shop: response.data.shop,
        message: 'Connection successful'
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.errors || error.message,
        message: 'Connection failed'
      };
    }
  }

  /**
   * Get shop information
   */
  async getShopInfo(shopDomain, accessToken) {
    try {
      const client = await this.createApiClient(shopDomain, accessToken);
      const response = await client.get('/shop.json');
      
      return {
        success: true,
        data: response.data.shop
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.errors || error.message
      };
    }
  }

  /**
   * Get recent orders from Shopify
   */
  async getRecentOrders(shopDomain, accessToken, limit = 50, status = 'any') {
    try {
      const client = await this.createApiClient(shopDomain, accessToken);
      const params = {
        limit,
        status,
        created_at_min: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() // Last 30 days
      };
      
      const response = await client.get('/orders.json', { params });
      
      return {
        success: true,
        data: response.data.orders
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.errors || error.message
      };
    }
  }

  /**
   * Get order details
   */
  async getOrderDetails(shopDomain, accessToken, orderId) {
    try {
      const client = await this.createApiClient(shopDomain, accessToken);
      const response = await client.get(`/orders/${orderId}.json`);
      
      return {
        success: true,
        data: response.data.order
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.errors || error.message
      };
    }
  }

  /**
   * Get customers
   */
  async getCustomers(shopDomain, accessToken, limit = 50) {
    try {
      const client = await this.createApiClient(shopDomain, accessToken);
      const params = { limit };
      
      const response = await client.get('/customers.json', { params });
      
      return {
        success: true,
        data: response.data.customers
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.errors || error.message
      };
    }
  }

  /**
   * Get products
   */
  async getProducts(shopDomain, accessToken, limit = 50) {
    try {
      const client = await this.createApiClient(shopDomain, accessToken);
      const params = { limit };
      
      const response = await client.get('/products.json', { params });
      
      return {
        success: true,
        data: response.data.products
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.errors || error.message
      };
    }
  }

  /**
   * Create customer query in database
   */
  async createCustomerQuery(userId, shopifyAccountId, queryData) {
    try {
      const customerQuery = new ShopifyCustomerQuery({
        userId,
        shopifyAccountId,
        customer: queryData.customer,
        queryInfo: {
          subject: queryData.subject,
          message: queryData.message,
          category: queryData.category || 'general',
          priority: queryData.priority || 'medium',
          source: queryData.source || 'email'
        }
      });

      await customerQuery.save();
      
      return {
        success: true,
        data: customerQuery
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Sync orders from Shopify to database
   */
  async syncOrders(userId, shopifyAccountId, shopDomain, accessToken) {
    try {
      const ordersResult = await this.getRecentOrders(shopDomain, accessToken);
      
      if (!ordersResult.success) {
        return ordersResult;
      }

      const syncedOrders = [];
      
      for (const shopifyOrder of ordersResult.data) {
        // Check if order already exists
        const existingOrder = await ShopifyOrder.findOne({
          userId,
          shopifyOrderId: shopifyOrder.id.toString()
        });

        if (!existingOrder) {
          const order = new ShopifyOrder({
            userId,
            shopifyAccountId,
            shopifyOrderId: shopifyOrder.id.toString(),
            orderNumber: shopifyOrder.order_number || shopifyOrder.name,
            orderInfo: {
              status: shopifyOrder.fulfillment_status || 'unfulfilled',
              financialStatus: shopifyOrder.financial_status,
              fulfillmentStatus: shopifyOrder.fulfillment_status || 'null',
              totalPrice: parseFloat(shopifyOrder.total_price),
              currency: shopifyOrder.currency,
              createdAt: new Date(shopifyOrder.created_at),
              updatedAt: new Date(shopifyOrder.updated_at)
            },
            customer: {
              id: shopifyOrder.customer?.id?.toString(),
              email: shopifyOrder.customer?.email,
              firstName: shopifyOrder.customer?.first_name,
              lastName: shopifyOrder.customer?.last_name,
              phone: shopifyOrder.customer?.phone
            },
            lineItems: shopifyOrder.line_items?.map(item => ({
              id: item.id.toString(),
              productId: item.product_id?.toString(),
              variantId: item.variant_id?.toString(),
              title: item.title,
              quantity: item.quantity,
              price: parseFloat(item.price)
            })) || [],
            shipping: {
              address: shopifyOrder.shipping_address ? {
                firstName: shopifyOrder.shipping_address.first_name,
                lastName: shopifyOrder.shipping_address.last_name,
                company: shopifyOrder.shipping_address.company,
                address1: shopifyOrder.shipping_address.address1,
                address2: shopifyOrder.shipping_address.address2,
                city: shopifyOrder.shipping_address.city,
                province: shopifyOrder.shipping_address.province,
                country: shopifyOrder.shipping_address.country,
                zip: shopifyOrder.shipping_address.zip,
                phone: shopifyOrder.shipping_address.phone
              } : null,
              method: shopifyOrder.shipping_lines?.[0]?.title,
              trackingNumber: shopifyOrder.fulfillments?.[0]?.tracking_number,
              trackingCompany: shopifyOrder.fulfillments?.[0]?.tracking_company
            }
          });

          await order.save();
          syncedOrders.push(order);
        }
      }

      // Update last sync time
      await ShopifyAccount.findByIdAndUpdate(shopifyAccountId, {
        'lastSync.orders': new Date()
      });

      return {
        success: true,
        data: {
          synced: syncedOrders.length,
          orders: syncedOrders
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get orders needing attention
   */
  async getOrdersNeedingAttention(userId) {
    try {
      const orders = await ShopifyOrder.findOrdersNeedingAttention(userId);
      
      return {
        success: true,
        data: orders
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get customer queries needing attention
   */
  async getCustomerQueriesNeedingAttention(userId) {
    try {
      const queries = await ShopifyCustomerQuery.findUrgentQueries(userId);
      
      return {
        success: true,
        data: queries
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get dashboard statistics
   */
  async getDashboardStats(userId) {
    try {
      const [orderStats, queryStats, storeStats] = await Promise.all([
        ShopifyOrder.getOrderStats(userId),
        ShopifyCustomerQuery.getQueryStats(userId),
        ShopifyAccount.getStoreStats(userId)
      ]);

      return {
        success: true,
        data: {
          orders: orderStats[0] || {
            totalOrders: 0,
            totalRevenue: 0,
            pendingOrders: 0,
            ordersWithQueries: 0,
            ordersResponded: 0
          },
          queries: queryStats[0] || {
            totalQueries: 0,
            resolvedQueries: 0,
            urgentQueries: 0,
            autoResponses: 0,
            averageResolutionTime: 0
          },
          stores: storeStats[0] || {
            totalStores: 0,
            activeStores: 0,
            totalOrdersProcessed: 0,
            totalQueriesResponded: 0
          }
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export const shopifyService = new ShopifyService();
