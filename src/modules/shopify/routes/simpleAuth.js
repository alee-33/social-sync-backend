import express from 'express';
import { simpleShopifyAuthController } from '../controllers/simpleAuthController.js';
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
 * Test Shopify configuration
 * GET /api/v1/shopify/simple/test-config
 */
router.get('/test-config', simpleShopifyAuthController.testConfig);

/**
 * Initiate Shopify OAuth flow (Simplified)
 * GET /api/v1/shopify/simple/initiate?shop=mystore
 */
router.get('/initiate', 
  validateRequest(initiateAuthSchema, 'query'),
  simpleShopifyAuthController.initiateAuth
);

/**
 * Handle Shopify OAuth callback (Simplified)
 * GET /api/v1/shopify/simple/callback?code=xxx&state=xxx&shop=xxx&hmac=xxx
 */
router.get('/callback', 
  simpleShopifyAuthController.handleCallback
);

export default router;
