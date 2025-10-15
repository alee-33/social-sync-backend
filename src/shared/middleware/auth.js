// ====================== AUTHENTICATION MIDDLEWARE =================

import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// ====================== AUTHENTICATION FUNCTIONS =================

/**
 * Middleware to authenticate JWT tokens
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Access token required',
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    
    // Get user from database
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token - user not found',
      });
    }

    // Add user to request object
    req.user = user;
    next();

  } catch (error) {
    console.error('Authentication error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid token',
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token expired',
      });
    }

    return res.status(500).json({
      success: false,
      error: 'Authentication failed',
    });
  }
};

/**
 * Middleware to check if user has specific role
 * @param {string|Array} roles - Required role(s)
 */
export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
    }

    const userRole = req.user.role || 'user';
    const requiredRoles = Array.isArray(roles) ? roles : [roles];

    if (!requiredRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
      });
    }

    next();
  };
};

/**
 * Middleware to check if user is admin
 */
export const requireAdmin = requireRole('admin');

/**
 * Middleware to check if user is premium
 */
export const requirePremium = requireRole(['premium', 'admin']);

/**
 * Middleware to check if user owns the resource
 * @param {string} userIdParam - Parameter name containing user ID
 */
export const requireOwnership = (userIdParam = 'userId') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
    }

    const resourceUserId = req.params[userIdParam] || req.body[userIdParam];
    
    if (req.user.id !== resourceUserId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied - insufficient permissions',
      });
    }

    next();
  };
};

/**
 * Middleware to check if user has connected social media accounts
 */
export const requireSocialMediaConnection = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
    }

    // Check if user has at least one connected social media account
    const hasFacebook = req.user.facebookAccounts && req.user.facebookAccounts.length > 0;
    const hasInstagram = req.user.instagramAccounts && req.user.instagramAccounts.length > 0;

    if (!hasFacebook && !hasInstagram) {
      return res.status(400).json({
        success: false,
        error: 'No social media accounts connected. Please connect at least one account.',
      });
    }

    next();

  } catch (error) {
    console.error('Social media connection check error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to verify social media connections',
    });
  }
};

/**
 * Middleware to check if user has specific platform connected
 * @param {string} platform - Platform name (facebook, instagram)
 */
export const requirePlatformConnection = (platform) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required',
        });
      }

      const platformAccounts = req.user[`${platform}Accounts`];
      
      if (!platformAccounts || platformAccounts.length === 0) {
        return res.status(400).json({
          success: false,
          error: `${platform} account not connected. Please connect your ${platform} account first.`,
        });
      }

      next();

    } catch (error) {
      console.error(`Platform connection check error (${platform}):`, error);
      return res.status(500).json({
        success: false,
        error: `Failed to verify ${platform} connection`,
      });
    }
  };
};

/**
 * Middleware to check if user has active subscription
 */
export const requireActiveSubscription = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
    }

    // Check if user has active subscription
    const now = new Date();
    const hasActiveSubscription = req.user.subscription && 
                                 req.user.subscription.status === 'active' && 
                                 new Date(req.user.subscription.expiresAt) > now;

    if (!hasActiveSubscription) {
      return res.status(402).json({
        success: false,
        error: 'Active subscription required',
        subscription: req.user.subscription,
      });
    }

    next();

  } catch (error) {
    console.error('Subscription check error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to verify subscription status',
    });
  }
};

/**
 * Middleware to check if user has reached usage limits
 */
export const checkUsageLimits = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
    }

    // Get user's current usage for the month
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    const usageKey = `usage.${currentMonth}`;
    
    const currentUsage = req.user[usageKey] || {
      posts: 0,
      comments: 0,
      aiGenerations: 0,
    };

    // Get user's plan limits
    const planLimits = req.user.plan?.limits || {
      posts: 100,
      comments: 500,
      aiGenerations: 50,
    };

    // Check if user has exceeded limits
    const exceededLimits = [];
    
    if (currentUsage.posts >= planLimits.posts) {
      exceededLimits.push('posts');
    }
    
    if (currentUsage.comments >= planLimits.comments) {
      exceededLimits.push('comments');
    }
    
    if (currentUsage.aiGenerations >= planLimits.aiGenerations) {
      exceededLimits.push('aiGenerations');
    }

    if (exceededLimits.length > 0) {
      return res.status(429).json({
        success: false,
        error: 'Usage limit exceeded',
        exceededLimits,
        currentUsage,
        planLimits,
      });
    }

    next();

  } catch (error) {
    console.error('Usage limits check error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to check usage limits',
    });
  }
};

// ====================== EXPORT ==================================

export default {
  authenticateToken,
  requireRole,
  requireAdmin,
  requirePremium,
  requireOwnership,
  requireSocialMediaConnection,
  requirePlatformConnection,
  requireActiveSubscription,
  checkUsageLimits,
};
