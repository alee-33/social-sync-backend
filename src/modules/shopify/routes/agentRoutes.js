import express from 'express';
import { shopifyAgent } from '../agents/shopifyAgent.js';
import { authenticateToken } from '../../../shared/middleware/auth.js';
import { validateRequest } from '../../../shared/middleware/validation.js';
import Joi from 'joi';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// Validation schemas
const processQuerySchema = Joi.object({
  queryId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({
      'string.pattern.base': 'Query ID must be a valid MongoDB ObjectId'
    })
});

const generateContentSchema = Joi.object({
  type: Joi.string()
    .valid('order_celebration', 'product_promotion', 'general')
    .required(),
  orderId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .when('type', {
      is: 'order_celebration',
      then: Joi.required(),
      otherwise: Joi.optional()
    }),
  productInfo: Joi.object({
    title: Joi.string().max(200),
    description: Joi.string().max(1000),
    price: Joi.number().min(0),
    currency: Joi.string().max(3)
  }).when('type', {
    is: 'product_promotion',
    then: Joi.required(),
    otherwise: Joi.optional()
  })
});

const batchProcessSchema = Joi.object({
  limit: Joi.number()
    .integer()
    .min(1)
    .max(50)
    .default(10)
});

/**
 * Process a specific customer query with AI
 */
router.post('/process-query', 
  validateRequest(processQuerySchema, 'body'),
  async (req, res) => {
    try {
      const { userId } = req.user;
      const { queryId } = req.body;

      const result = await shopifyAgent.processCustomerQuery(queryId);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to process customer query',
          error: result.error
        });
      }

      res.json({
        success: true,
        message: 'Customer query processed successfully',
        data: {
          analysis: result.analysis,
          suggestedResponse: result.suggestedResponse,
          confidence: result.confidence
        }
      });

    } catch (error) {
      console.error('Error processing customer query:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
);

/**
 * Generate social media content
 */
router.post('/generate-content', 
  validateRequest(generateContentSchema, 'body'),
  async (req, res) => {
    try {
      const { userId } = req.user;
      const { type, orderId, productInfo } = req.body;

      let result;

      if (type === 'order_celebration') {
        // Import here to avoid circular dependency
        const { ShopifyOrder } = await import('../../../shared/models/index.js');
        
        const order = await ShopifyOrder.findOne({ 
          _id: orderId, 
          userId 
        }).populate('shopifyAccountId', 'storeInfo.name');

        if (!order) {
          return res.status(404).json({
            success: false,
            message: 'Order not found'
          });
        }

        result = await shopifyAgent.generateOrderCelebrationPost(order);
      } else if (type === 'product_promotion') {
        result = await shopifyAgent.generateSocialMediaContent(
          productInfo,
          null,
          'Our Store'
        );
      } else {
        result = await shopifyAgent.generateSocialMediaContent(
          null,
          null,
          'Our Store'
        );
      }

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to generate content',
          error: result.error
        });
      }

      res.json({
        success: true,
        message: 'Content generated successfully',
        data: {
          content: result.content,
          type: result.type || type
        }
      });

    } catch (error) {
      console.error('Error generating content:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
);

/**
 * Analyze customer query sentiment and intent
 */
router.post('/analyze-query', async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Query text is required'
      });
    }

    const result = await shopifyAgent.analyzeCustomerQuery(query);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: 'Failed to analyze query',
        error: result.error
      });
    }

    res.json({
      success: true,
      message: 'Query analyzed successfully',
      data: result.analysis
    });

  } catch (error) {
    console.error('Error analyzing query:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

/**
 * Batch process pending customer queries
 */
router.post('/batch-process', 
  validateRequest(batchProcessSchema, 'body'),
  async (req, res) => {
    try {
      const { userId } = req.user;
      const { limit } = req.body;

      const result = await shopifyAgent.processPendingQueries(userId, limit);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to process pending queries',
          error: result.error
        });
      }

      res.json({
        success: true,
        message: 'Pending queries processed successfully',
        data: {
          processed: result.processed,
          results: result.results
        }
      });

    } catch (error) {
      console.error('Error batch processing queries:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
);

/**
 * Generate customer support response
 */
router.post('/generate-response', async (req, res) => {
  try {
    const { customerQuery, orderInfo, storeInfo } = req.body;

    if (!customerQuery || !customerQuery.message) {
      return res.status(400).json({
        success: false,
        message: 'Customer query message is required'
      });
    }

    const result = await shopifyAgent.generateCustomerResponse(
      { queryInfo: { message: customerQuery.message } },
      orderInfo,
      storeInfo
    );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: 'Failed to generate response',
        error: result.error
      });
    }

    res.json({
      success: true,
      message: 'Response generated successfully',
      data: {
        response: result.response,
        confidence: result.confidence
      }
    });

  } catch (error) {
    console.error('Error generating response:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

export default router;
