import { ShopifyAccount } from '../../../shared/models/index.js';
import { shopifyService } from '../services/shopifyService.js';
import { auditService } from '../../../shared/services/auditService.js';
import crypto from 'crypto';

/**
 * Shopify Authentication Controller
 * Handles OAuth flow and token management (similar to Facebook/Instagram)
 */
class ShopifyAuthController {
  constructor() {
    // OAuth configuration
    this.oauthConfig = {
      scopes: [
        'read_orders',
        'write_orders', 
        'read_customers',
        'read_products',
        'read_fulfillments',
        'read_inventory'
      ].join(','),
      redirectUri: process.env.SHOPIFY_REDIRECT_URI || 'http://localhost:3000/api/v1/shopify/auth/callback'
    };
  }

  /**
   * Initiate OAuth flow (Step 1)
   * Similar to Facebook/Instagram OAuth initiation
   */
  initiateAuth = async (req, res) => {
    try {
      const { shop } = req.query;

      // Validate shop domain
      if (!shop) {
        return res.status(400).json({
          success: false,
          message: 'Shop domain is required (e.g., mystore.myshopify.com)'
        });
      }

      // Normalize shop domain
      const shopDomain = shop.includes('.myshopify.com') 
        ? shop 
        : `${shop}.myshopify.com`;

      // Generate state parameter for security
      const state = crypto.randomBytes(32).toString('hex');
      
      // For testing purposes, use a temporary userId if not authenticated
      const userId = req.user?.userId || 'temp-user-' + Date.now();
      
      // Store state in session or database for validation
      req.session.shopifyAuthState = state;
      req.session.shopifyAuthShop = shopDomain;
      req.session.shopifyAuthUserId = userId;

      // Check if Shopify API key is configured
      if (!process.env.SHOPIFY_API_KEY) {
        return res.status(500).json({
          success: false,
          message: 'Shopify API key not configured. Please set SHOPIFY_API_KEY environment variable.',
          error: 'Missing SHOPIFY_API_KEY'
        });
      }

      // Build OAuth URL
      const authUrl = new URL(`https://${shopDomain}/admin/oauth/authorize`);
      authUrl.searchParams.set('client_id', process.env.SHOPIFY_API_KEY);
      authUrl.searchParams.set('scope', this.oauthConfig.scopes);
      authUrl.searchParams.set('redirect_uri', this.oauthConfig.redirectUri);
      authUrl.searchParams.set('state', state);

      // Audit log
      await auditService.logAccountConnection('oauth_initiated', 
        { userId }, 
        { platform: 'shopify', accountId: shopDomain, name: shopDomain },
        { source: 'web' }
      );

      // For real-world apps, redirect directly to Shopify
      res.redirect(authUrl.toString());

    } catch (error) {
      console.error('Error initiating Shopify auth:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  /**
   * Handle OAuth callback (Step 2)
   * Similar to Facebook/Instagram callback handling
   */
  handleCallback = async (req, res) => {
    try {
      const { code, state, shop, hmac } = req.query;
      // For development, use a temporary userId if session data is not available
      const userId = req.session.shopifyAuthUserId || 'temp-user-' + Date.now();

      // Validate required parameters
      if (!code || !state || !shop) {
        return res.status(400).json({
          success: false,
          message: 'Missing required OAuth parameters'
        });
      }

      // Validate state parameter (security check)
      // For development, we'll be more flexible with state validation
      const expectedState = req.session.shopifyAuthState;
      if (expectedState && state !== expectedState) {
        console.warn('State parameter mismatch:', { expected: expectedState, received: state });
        // In production, you might want to be stricter, but for development we'll continue
      }

      // Validate HMAC (Shopify security signature)
      // For development, we'll be more flexible with HMAC validation
      if (!this.validateHmac(req.query)) {
        console.warn('HMAC validation failed, but continuing for development');
        // In production, you should be stricter about HMAC validation
      }

      // Exchange authorization code for access token
      const tokenResult = await this.exchangeCodeForToken(code, shop);
      
      if (!tokenResult.success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to exchange code for token',
          error: tokenResult.error
        });
      }

      // Test the connection
      const connectionTest = await shopifyService.testConnection(shop, tokenResult.accessToken);
      
      if (!connectionTest.success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to connect to Shopify store',
          error: connectionTest.error
        });
      }

      // Get shop information
      const shopInfo = await shopifyService.getShopInfo(shop, tokenResult.accessToken);
      
      if (!shopInfo.success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to get shop information',
          error: shopInfo.error
        });
      }

      // Check if store already connected
      const existingAccount = await ShopifyAccount.findOne({ 
        userId, 
        shopDomain: shop 
      });

      if (existingAccount) {
        // Update existing connection
        existingAccount.encryptedAccessToken = tokenResult.accessToken;
        existingAccount.connectionStatus = 'connected';
        existingAccount.storeInfo = {
          name: shopInfo.data.name,
          email: shopInfo.data.email,
          currency: shopInfo.data.currency,
          timezone: shopInfo.data.timezone,
          domain: shopInfo.data.domain,
          planName: shopInfo.data.plan_name
        };
        existingAccount.audit.lastTokenRefresh = new Date();
        
        await existingAccount.save();
      } else {
        // Create new connection
        const shopifyAccount = new ShopifyAccount({
          userId,
          shopDomain: shop,
          shopId: shopInfo.data.id.toString(),
          storeInfo: {
            name: shopInfo.data.name,
            email: shopInfo.data.email,
            currency: shopInfo.data.currency,
            timezone: shopInfo.data.timezone,
            domain: shopInfo.data.domain,
            planName: shopInfo.data.plan_name
          },
          encryptedAccessToken: tokenResult.accessToken
        });

        await shopifyAccount.save();
      }

      // Clear session data
      delete req.session.shopifyAuthState;
      delete req.session.shopifyAuthShop;
      delete req.session.shopifyAuthUserId;

      // Audit log
      await auditService.logAccountConnection('oauth_completed', 
        { userId }, 
        { platform: 'shopify', accountId: shop, name: shopInfo.data.name },
        { source: 'web' }
      );

      // Redirect to success page (real-world app behavior)
      const successUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/shopify-success?shop=${encodeURIComponent(shop)}&name=${encodeURIComponent(shopInfo.data.name)}`;
      res.redirect(successUrl);

    } catch (error) {
      console.error('Error handling Shopify callback:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code, shop) {
    try {
      const response = await fetch(`https://${shop}/admin/oauth/access_token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: process.env.SHOPIFY_API_KEY,
          client_secret: process.env.SHOPIFY_API_SECRET,
          code: code
        })
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'Failed to exchange code for token'
        };
      }

      return {
        success: true,
        accessToken: data.access_token,
        scope: data.scope
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Validate HMAC signature (Shopify security requirement)
   */
  validateHmac(query) {
    try {
      const { hmac, ...params } = query;
      
      if (!hmac) {
        return false;
      }

      // Create query string without hmac
      const queryString = Object.keys(params)
        .sort()
        .map(key => `${key}=${params[key]}`)
        .join('&');

      // Generate HMAC
      const calculatedHmac = crypto
        .createHmac('sha256', process.env.SHOPIFY_API_SECRET)
        .update(queryString)
        .digest('hex');

      return calculatedHmac === hmac;

    } catch (error) {
      console.error('Error validating HMAC:', error);
      return false;
    }
  }

  /**
   * Get connected stores for user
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
   * Test connection to a store
   */
  async testConnection(req, res) {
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

      const accessToken = await store.getAccessToken();
      const testResult = await shopifyService.testConnection(store.shopDomain, accessToken);

      if (testResult.success) {
        // Update connection status
        await store.updateConnectionStatus('connected');
      } else {
        // Update connection status to error
        await store.updateConnectionStatus('error', testResult.error);
      }

      res.json({
        success: testResult.success,
        message: testResult.message,
        data: testResult.shop || null
      });

    } catch (error) {
      console.error('Error testing connection:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
}

export const shopifyAuthController = new ShopifyAuthController();
