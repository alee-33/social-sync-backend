// ====================== RATE LIMITING MIDDLEWARE =================

import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import Redis from 'ioredis';

// ====================== REDIS CONFIGURATION =====================

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD,
  retryDelayOnFailover: 100,
  enableReadyCheck: false,
  maxRetriesPerRequest: null,
});

// ====================== RATE LIMIT STORE ========================

// Create unique store instances for each rate limiter
const createStore = (prefix) => new RedisStore({
  sendCommand: (...args) => redis.call(...args),
  prefix: prefix,
});

// ====================== RATE LIMIT CONFIGURATIONS ===============

/**
 * Create a rate limiter with custom configuration
 * @param {string} keyPrefix - Prefix for the rate limit key
 * @param {number} windowMs - Time window in milliseconds
 * @param {number} max - Maximum number of requests per window
 * @param {Object} options - Additional options
 */
export const createRateLimiter = (keyPrefix, windowMs, max, options = {}) => {
  return rateLimit({
    store: createStore(keyPrefix),
    keyGenerator: (req) => {
      const userId = req.user?.id || req.ip;
      return `${keyPrefix}:${userId}`;
    },
    windowMs,
    max,
    message: {
      success: false,
      error: 'Too many requests, please try again later.',
      retryAfter: Math.ceil(windowMs / 1000),
    },
    standardHeaders: true,
    legacyHeaders: false,
    ...options,
  });
};

/**
 * Rate limiter for authentication endpoints
 */
export const authRateLimiter = createRateLimiter(
  'auth',
  15 * 60 * 1000, // 15 minutes
  5, // 5 attempts per 15 minutes
  {
    message: {
      success: false,
      error: 'Too many authentication attempts, please try again in 15 minutes.',
    },
  }
);

/**
 * Rate limiter for API endpoints
 */
export const apiRateLimiter = createRateLimiter(
  'api',
  15 * 60 * 1000, // 15 minutes
  100, // 100 requests per 15 minutes
);

/**
 * Rate limiter for social media operations
 */
export const socialMediaRateLimiter = createRateLimiter(
  'social_media',
  60 * 1000, // 1 minute
  10, // 10 requests per minute
);

/**
 * Rate limiter for AI content generation
 */
export const aiContentRateLimiter = createRateLimiter(
  'ai_content',
  60 * 1000, // 1 minute
  3, // 3 AI generations per minute
  {
    message: {
      success: false,
      error: 'AI content generation rate limit exceeded. Please wait before generating more content.',
    },
  }
);

/**
 * Rate limiter for file uploads
 */
export const uploadRateLimiter = createRateLimiter(
  'upload',
  60 * 1000, // 1 minute
  5, // 5 uploads per minute
);

/**
 * Rate limiter for webhook endpoints
 */
export const webhookRateLimiter = createRateLimiter(
  'webhook',
  60 * 1000, // 1 minute
  50, // 50 webhook calls per minute
);

/**
 * Rate limiter for admin operations
 */
export const adminRateLimiter = createRateLimiter(
  'admin',
  60 * 1000, // 1 minute
  20, // 20 admin operations per minute
);

/**
 * Rate limiter for user registration
 */
export const registrationRateLimiter = createRateLimiter(
  'registration',
  60 * 60 * 1000, // 1 hour
  3, // 3 registrations per hour per IP
  {
    message: {
      success: false,
      error: 'Too many registration attempts, please try again in an hour.',
    },
  }
);

/**
 * Rate limiter for password reset
 */
export const passwordResetRateLimiter = createRateLimiter(
  'password_reset',
  60 * 60 * 1000, // 1 hour
  3, // 3 password reset attempts per hour
  {
    message: {
      success: false,
      error: 'Too many password reset attempts, please try again in an hour.',
    },
  }
);

// ====================== DYNAMIC RATE LIMITER ====================

/**
 * Create a dynamic rate limiter based on user plan
 * @param {string} keyPrefix - Prefix for the rate limit key
 * @param {Function} getLimits - Function to get limits based on user
 */
export const createDynamicRateLimiter = (keyPrefix, getLimits) => {
  return async (req, res, next) => {
    try {
      const userId = req.user?.id || req.ip;
      const limits = await getLimits(req.user);
      
      const limiter = createRateLimiter(
        keyPrefix,
        limits.windowMs,
        limits.max,
        limits.options
      );
      
      limiter(req, res, next);
    } catch (error) {
      console.error('Dynamic rate limiter error:', error);
      next();
    }
  };
};

/**
 * Get rate limits based on user plan
 * @param {Object} user - User object
 */
export const getUserRateLimits = (user) => {
  const plan = user?.plan?.name || 'free';
  
  const planLimits = {
    free: {
      windowMs: 60 * 1000, // 1 minute
      max: 10,
      options: {
        message: {
          success: false,
          error: 'Rate limit exceeded. Upgrade your plan for higher limits.',
        },
      },
    },
    basic: {
      windowMs: 60 * 1000, // 1 minute
      max: 50,
      options: {},
    },
    premium: {
      windowMs: 60 * 1000, // 1 minute
      max: 100,
      options: {},
    },
    enterprise: {
      windowMs: 60 * 1000, // 1 minute
      max: 500,
      options: {},
    },
  };
  
  return planLimits[plan] || planLimits.free;
};

/**
 * Rate limiter that adapts to user plan
 */
export const adaptiveRateLimiter = createDynamicRateLimiter(
  'adaptive',
  getUserRateLimits
);

// ====================== AGENT-SPECIFIC RATE LIMITERS ============

/**
 * Rate limiter for agent workflow execution
 */
export const agentWorkflowRateLimiter = createRateLimiter(
  'agent_workflow',
  60 * 1000, // 1 minute
  5, // 5 workflows per minute
  {
    message: {
      success: false,
      error: 'Agent workflow rate limit exceeded. Please wait before starting another workflow.',
    },
  }
);

/**
 * Rate limiter for trend research
 */
export const trendResearchRateLimiter = createRateLimiter(
  'trend_research',
  60 * 1000, // 1 minute
  5, // 5 trend researches per minute
);

/**
 * Rate limiter for content creation
 */
export const contentCreationRateLimiter = createRateLimiter(
  'content_creation',
  60 * 1000, // 1 minute
  3, // 3 content creations per minute
);

/**
 * Rate limiter for agent execution
 */
export const agentExecutionRateLimiter = createRateLimiter(
  'agent_execution',
  60 * 1000, // 1 minute
  20, // 20 agent executions per minute
);

// ====================== UTILITY FUNCTIONS ======================

/**
 * Get rate limit status for a user
 * @param {string} userId - User ID
 * @param {string} keyPrefix - Rate limit key prefix
 */
export const getRateLimitStatus = async (userId, keyPrefix) => {
  try {
    const key = `${keyPrefix}:${userId}`;
    const current = await redis.get(key);
    const ttl = await redis.ttl(key);
    
    return {
      current: current ? parseInt(current) : 0,
      ttl: ttl > 0 ? ttl : 0,
      remaining: Math.max(0, 100 - (current ? parseInt(current) : 0)), // Assuming max 100
    };
  } catch (error) {
    console.error('Rate limit status error:', error);
    return null;
  }
};

/**
 * Reset rate limit for a user
 * @param {string} userId - User ID
 * @param {string} keyPrefix - Rate limit key prefix
 */
export const resetRateLimit = async (userId, keyPrefix) => {
  try {
    const key = `${keyPrefix}:${userId}`;
    await redis.del(key);
    return true;
  } catch (error) {
    console.error('Rate limit reset error:', error);
    return false;
  }
};

// ====================== EXPORT ==================================

export const rateLimiter = createRateLimiter;

export default {
  createRateLimiter,
  authRateLimiter,
  apiRateLimiter,
  socialMediaRateLimiter,
  aiContentRateLimiter,
  uploadRateLimiter,
  webhookRateLimiter,
  adminRateLimiter,
  registrationRateLimiter,
  passwordResetRateLimiter,
  createDynamicRateLimiter,
  adaptiveRateLimiter,
  agentWorkflowRateLimiter,
  trendResearchRateLimiter,
  contentCreationRateLimiter,
  agentExecutionRateLimiter,
  getRateLimitStatus,
  resetRateLimit,
};
