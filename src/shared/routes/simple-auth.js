import express from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// ==================== REGISTRATION ====================

/**
 * Register a new user
 * POST /api/auth/register
 */
router.post('/register', async (req, res) => {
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
      error: 'Registration failed',
      details: error.message
    });
  }
});

// ==================== LOGIN ====================

/**
 * Login user
 * POST /api/auth/login
 */
router.post('/login', async (req, res) => {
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
      error: 'Login failed',
      details: error.message
    });
  }
});

export default router;
