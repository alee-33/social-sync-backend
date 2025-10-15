import express from 'express';
import { shopifyAuthController } from '../controllers/authController.js';
import { authenticateToken } from '../../../shared/middleware/auth.js';
import { validateRequest } from '../../../shared/middleware/validation.js';
import Joi from 'joi';

const router = express.Router();

// Validation schemas
const initiateAuthSchema = Joi.object({
  shop: Joi.string()
    .pattern(/^[a-zA-Z0-9-]+(\.myshopify\.com)?$/)
    .required()
    .messages({
      'string.pattern.base': 'Shop must be a valid Shopify domain (e.g., mystore or mystore.myshopify.com)'
    })
});

/**
 * Initiate Shopify OAuth flow
 * GET /api/v1/shopify/auth/initiate?shop=mystore
 */
router.get('/initiate', 
  validateRequest(initiateAuthSchema, 'query'),
  shopifyAuthController.initiateAuth
);

/**
 * Handle Shopify OAuth callback
 * GET /api/v1/shopify/auth/callback?code=xxx&state=xxx&shop=xxx&hmac=xxx
 */
router.get('/callback', 
  shopifyAuthController.handleCallback
);

/**
 * Get connected Shopify stores
 * GET /api/v1/shopify/auth/stores
 */
router.get('/stores', 
  authenticateToken,
  shopifyAuthController.getConnectedStores
);

/**
 * Disconnect a Shopify store
 * DELETE /api/v1/shopify/auth/stores/:storeId
 */
router.delete('/stores/:storeId', 
  authenticateToken,
  shopifyAuthController.disconnectStore
);

/**
 * Test connection to a Shopify store
 * POST /api/v1/shopify/auth/stores/:storeId/test
 */
router.post('/stores/:storeId/test', 
  authenticateToken,
  shopifyAuthController.testConnection
);

export default router;
