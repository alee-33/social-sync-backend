import crypto from 'crypto';

/**
 * Simplified Shopify Authentication Controller for Testing
 */
class SimpleShopifyAuthController {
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
   * Initiate OAuth flow (Step 1) - Simplified for testing
   */
  async initiateAuth(req, res) {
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

      // Check if Shopify API key is configured
      if (!process.env.SHOPIFY_API_KEY) {
        return res.status(500).json({
          success: false,
          message: 'Shopify API key not configured. Please set SHOPIFY_API_KEY environment variable.',
          error: 'Missing SHOPIFY_API_KEY',
          instructions: 'Add SHOPIFY_API_KEY to your .env file'
        });
      }

      // Generate state parameter for security
      const state = crypto.randomBytes(32).toString('hex');
      
      // Build OAuth URL
      const authUrl = new URL(`https://${shopDomain}/admin/oauth/authorize`);
      authUrl.searchParams.set('client_id', process.env.SHOPIFY_API_KEY);
      authUrl.searchParams.set('scope', this.oauthConfig.scopes);
      authUrl.searchParams.set('redirect_uri', this.oauthConfig.redirectUri);
      authUrl.searchParams.set('state', state);

      // For testing, return the URL instead of redirecting
      res.json({
        success: true,
        message: 'OAuth URL generated successfully',
        authUrl: authUrl.toString(),
        shopDomain,
        state,
        instructions: 'Copy the authUrl and paste it in your browser to complete the OAuth flow'
      });

    } catch (error) {
      console.error('Shopify OAuth initiation error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to initiate Shopify OAuth',
        error: error.message
      });
    }
  }

  /**
   * Handle OAuth callback (Step 2) - Simplified for testing
   */
  async handleCallback(req, res) {
    try {
      const { code, state, shop, hmac } = req.query;

      // Validate required parameters
      if (!code || !state || !shop) {
        return res.status(400).json({
          success: false,
          message: 'Missing required OAuth parameters (code, state, shop)'
        });
      }

      // For testing, just return the received parameters
      res.json({
        success: true,
        message: 'OAuth callback received successfully',
        receivedParams: {
          code: code ? 'Present' : 'Missing',
          state: state ? 'Present' : 'Missing',
          shop: shop || 'Missing',
          hmac: hmac ? 'Present' : 'Missing'
        },
        instructions: 'OAuth callback is working! Next step would be to exchange code for access token.'
      });

    } catch (error) {
      console.error('Shopify OAuth callback error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to handle Shopify OAuth callback',
        error: error.message
      });
    }
  }

  /**
   * Test endpoint to check configuration
   */
  async testConfig(req, res) {
    try {
      const config = {
        hasApiKey: !!process.env.SHOPIFY_API_KEY,
        hasApiSecret: !!process.env.SHOPIFY_API_SECRET,
        redirectUri: this.oauthConfig.redirectUri,
        scopes: this.oauthConfig.scopes
      };

      res.json({
        success: true,
        message: 'Shopify configuration check',
        config,
        instructions: config.hasApiKey && config.hasApiSecret 
          ? 'Configuration looks good! You can test OAuth flow.'
          : 'Please set SHOPIFY_API_KEY and SHOPIFY_API_SECRET in your .env file'
      });

    } catch (error) {
      console.error('Shopify config test error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to check Shopify configuration',
        error: error.message
      });
    }
  }
}

export const simpleShopifyAuthController = new SimpleShopifyAuthController();
