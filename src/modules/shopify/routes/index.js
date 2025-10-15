import express from 'express';
import { shopifyController } from '../controllers/shopifyController.js';
import shopifyAuthRoutes from './auth.js';
import { authenticateToken } from '../../../shared/middleware/auth.js';
import { validateRequest } from '../../../shared/middleware/validation.js';
import Joi from 'joi';

const router = express.Router();

// Shopify Authentication routes (no auth middleware needed for OAuth flow)
router.use('/auth', shopifyAuthRoutes);

// Test routes (no auth middleware needed for testing)
import shopifyTestRoutes from './test.js';
router.use('/test', shopifyTestRoutes);

// Apply authentication middleware to all other routes
router.use(authenticateToken);

// Validation schemas
const connectStoreSchema = Joi.object({
  shopDomain: Joi.string()
    .pattern(/^[a-zA-Z0-9-]+\.myshopify\.com$/)
    .required()
    .messages({
      'string.pattern.base': 'Shop domain must be a valid Shopify domain (e.g., mystore.myshopify.com)'
    }),
  accessToken: Joi.string()
    .min(10)
    .required()
    .messages({
      'string.min': 'Access token must be at least 10 characters'
    })
});

const createCustomerQuerySchema = Joi.object({
  customer: Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Valid customer email is required'
      }),
    firstName: Joi.string().max(50).optional(),
    lastName: Joi.string().max(50).optional(),
    phone: Joi.string().max(20).optional()
  }).required(),
  subject: Joi.string()
    .max(200)
    .required()
    .messages({
      'string.max': 'Subject must be 200 characters or less'
    }),
  message: Joi.string()
    .max(2000)
    .required()
    .messages({
      'string.max': 'Message must be 2000 characters or less'
    }),
  category: Joi.string()
    .valid('order_status', 'product_inquiry', 'shipping', 'return', 'refund', 'general', 'complaint', 'compliment')
    .default('general'),
  priority: Joi.string()
    .valid('low', 'medium', 'high', 'urgent')
    .default('medium')
});

const queryParamsSchema = Joi.object({
  status: Joi.string()
    .valid('all', 'new', 'in_progress', 'waiting_customer', 'resolved', 'closed')
    .default('all'),
  priority: Joi.string()
    .valid('all', 'low', 'medium', 'high', 'urgent')
    .default('all'),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(50),
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
});

const orderQueryParamsSchema = Joi.object({
  status: Joi.string()
    .valid('all', 'pending', 'paid', 'partially_paid', 'refunded', 'voided', 'partially_refunded', 'unfulfilled', 'fulfilled')
    .default('all'),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(50),
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
});

// Store Management Routes
router.post('/stores/connect', 
  validateRequest(connectStoreSchema, 'body'),
  shopifyController.connectStore
);

router.get('/stores', 
  shopifyController.getConnectedStores
);

router.delete('/stores/:storeId', 
  shopifyController.disconnectStore
);

// Order Management Routes
router.post('/stores/:storeId/sync-orders', 
  shopifyController.syncOrders
);

router.get('/orders', 
  validateRequest(orderQueryParamsSchema, 'query'),
  shopifyController.getOrders
);

router.get('/orders/needing-attention', 
  shopifyController.getOrdersNeedingAttention
);

// Customer Query Management Routes
router.post('/stores/:storeId/customer-queries', 
  validateRequest(createCustomerQuerySchema, 'body'),
  shopifyController.createCustomerQuery
);

router.get('/customer-queries', 
  validateRequest(queryParamsSchema, 'query'),
  shopifyController.getCustomerQueries
);

router.get('/customer-queries/needing-attention', 
  shopifyController.getCustomerQueriesNeedingAttention
);

// Dashboard and Statistics Routes
router.get('/dashboard/stats', 
  shopifyController.getDashboardStats
);

// Health check for Shopify module
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Shopify module is healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

export default router;
