import express from 'express';
import { facebookAuthController } from '../controllers/authController.js';
import { validateUserId } from '../../../shared/middleware/validation.js';

const router = express.Router();

// OAuth Authentication Routes
router.get('/auth', facebookAuthController.initAuth);
router.get('/callback', facebookAuthController.handleCallback);

// Manual user creation for testing
router.post('/manual-create', facebookAuthController.createManualUser);

// User authentication status
router.get('/auth/status/:userId', validateUserId, facebookAuthController.getAuthStatus);

// Refresh tokens
router.post('/auth/refresh/:userId', validateUserId, facebookAuthController.refreshTokens);

export default router;
