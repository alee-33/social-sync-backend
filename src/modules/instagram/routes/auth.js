import express from 'express';
import { instagramAuthController } from '../controllers/authController.js';
import { validateUserId } from '../../../shared/middleware/validation.js';

const router = express.Router();

// OAuth Authentication Routes
router.get('/auth', instagramAuthController.initAuth);
router.get('/callback', instagramAuthController.handleCallback);

// User authentication status
router.get('/auth/status/:userId', validateUserId, instagramAuthController.getAuthStatus);

// Account information
router.get('/auth/account/:userId', validateUserId, instagramAuthController.getAccountInfo);

// Refresh tokens
router.post('/auth/refresh/:userId', validateUserId, instagramAuthController.refreshTokens);

export default router;
