import express from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { encryptionService } from '../services/encryptionService.js';
import { authenticateToken } from '../middleware/auth.js';
import { rateLimiter } from '../middleware/rateLimiter.js';
import { auditMiddleware } from '../middleware/auditMiddleware.js';
import { auditService } from '../services/auditService.js';

const router = express.Router();

// ==================== REGISTRATION ====================

/**
 * Register a new user
 * POST /api/auth/register
 */
router.post('/register', 
  rateLimiter('signup', 3, 60), // 3 attempts per hour
  auditMiddleware(),
  async (req, res) => {
    try {
      const { email, password, firstName, lastName, userId } = req.body;

      // Validation
      if (!email || !password || !firstName || !lastName || !userId) {
        return res.status(400).json({
          success: false,
          error: 'All fields are required'
        });
      }

      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          error: 'Password must be at least 8 characters long'
        });
      }

      // Check if user already exists
      const existingUser = await User.findOne({
        $or: [{ email }, { userId }]
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          error: 'User already exists with this email or userId'
        });
      }

      // Create new user
      const user = new User({
        userId,
        email: email.toLowerCase(),
        profile: {
          firstName,
          lastName
        },
        authMethod: 'email',
        status: 'active', // Auto-activate for testing
        subscription: {
          plan: 'free',
          status: 'active'
        }
      });

      // Set password
      await user.setPassword(password);

      // Generate API key
      const apiKey = await user.generateApiKey();

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: user._id,
          email: user.email,
          userCustomId: user.userId
        },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: '24h' }
      );

      // Log registration
      await auditService.logAuthEvent('user_registration', {
        userId: user.userId,
        email: user.email
      }, {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        authMethod: 'email'
      });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: {
            id: user._id,
            userId: user.userId,
            email: user.email,
            firstName: user.profile.firstName,
            lastName: user.profile.lastName,
            status: user.status,
            subscription: user.subscription
          },
          token,
          apiKey
        }
      });

    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({
        success: false,
        error: 'Registration failed'
      });
    }
  }
);

// ==================== LOGIN ====================

/**
 * Login user
 * POST /api/auth/login
 */
router.post('/login',
  rateLimiter('login', 5, 60), // 5 attempts per hour
  auditMiddleware(),
  async (req, res) => {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Email and password are required'
        });
      }

      // Find user
      const user = await User.findOne({ 
        email: email.toLowerCase(),
        status: { $in: ['active', 'pending_verification'] }
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        });
      }

      // Check if account is locked
      if (user.isLocked) {
        return res.status(423).json({
          success: false,
          error: 'Account is temporarily locked due to too many failed attempts'
        });
      }

      // Verify password
      const isValidPassword = await user.verifyPassword(password);

      if (!isValidPassword) {
        // Increment failed login attempts
        await user.incLoginAttempts();

        // Log failed login
        await auditService.logAuthEvent('user_login_failed', {
          userId: user.userId,
          email: user.email
        }, {
          ipAddress: req.ip,
          userAgent: req.get('User-Agent'),
          reason: 'invalid_password'
        });

        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        });
      }

      // Reset failed login attempts
      await user.resetLoginAttempts();

      // Update last login
      user.lastLoginAt = new Date();
      await user.save();

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: user._id,
          email: user.email,
          userCustomId: user.userId
        },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: '24h' }
      );

      // Log successful login
      await auditService.logAuthEvent('user_login', {
        userId: user.userId,
        email: user.email
      }, {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        authMethod: 'email'
      });

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user._id,
            userId: user.userId,
            email: user.email,
            firstName: user.profile.firstName,
            lastName: user.profile.lastName,
            status: user.status,
            subscription: user.subscription
          },
          token
        }
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        error: 'Login failed'
      });
    }
  }
);

// ==================== PROFILE ====================

/**
 * Get current user profile
 * GET /api/auth/profile
 */
router.get('/profile',
  authenticateToken,
  auditMiddleware(),
  async (req, res) => {
    try {
      const user = await User.findById(req.user._id).select('-security.passwordHash -security.passwordSalt');

      res.json({
        success: true,
        data: {
          user: {
            id: user._id,
            userId: user.userId,
            email: user.email,
            firstName: user.profile.firstName,
            lastName: user.profile.lastName,
            status: user.status,
            subscription: user.subscription,
            usage: user.usage,
            preferences: user.preferences
          }
        }
      });

    } catch (error) {
      console.error('Profile error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get profile'
      });
    }
  }
);

// ==================== REFRESH TOKEN ====================

/**
 * Refresh JWT token
 * POST /api/auth/refresh
 */
router.post('/refresh',
  authenticateToken,
  auditMiddleware(),
  async (req, res) => {
    try {
      const user = req.user;

      // Generate new token
      const token = jwt.sign(
        { 
          userId: user._id,
          email: user.email,
          userCustomId: user.userId
        },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: '24h' }
      );

      res.json({
        success: true,
        data: { token }
      });

    } catch (error) {
      console.error('Token refresh error:', error);
      res.status(500).json({
        success: false,
        error: 'Token refresh failed'
      });
    }
  }
);

// ==================== LOGOUT ====================

/**
 * Logout user (client-side token removal)
 * POST /api/auth/logout
 */
router.post('/logout',
  authenticateToken,
  auditMiddleware(),
  async (req, res) => {
    try {
      // Log logout event
      await auditService.logAuthEvent('user_logout', {
        userId: req.user.userId,
        email: req.user.email
      }, {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.json({
        success: true,
        message: 'Logout successful'
      });

    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({
        success: false,
        error: 'Logout failed'
      });
    }
  }
);

export default router;
