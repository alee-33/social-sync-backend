import express from 'express';
import { instagramUsersController } from '../controllers/usersController.js';
import { validateUserId } from '../../../shared/middleware/validation.js';

const router = express.Router();

// Instagram API user data routes
router.get('/:userId/instagram-details', validateUserId, instagramUsersController.getInstagramAccountDetails);

// Stored user data management
router.get('/:userId', validateUserId, instagramUsersController.getUser);
router.put('/:userId', validateUserId, instagramUsersController.updateUser);
router.delete('/:userId', validateUserId, instagramUsersController.deleteUser);

// User analytics and insights
router.get('/:userId/stats', validateUserId, instagramUsersController.getUserStats);
router.get('/:userId/activity', validateUserId, instagramUsersController.getUserActivity);
router.get('/:userId/insights', validateUserId, instagramUsersController.getInsightsDashboard);

// Media insights
router.get('/:userId/media/:mediaId/insights', validateUserId, instagramUsersController.getMediaInsights);

// Followers information
router.get('/:userId/followers', validateUserId, instagramUsersController.getFollowers);

// Account management
router.post('/:userId/deactivate', validateUserId, instagramUsersController.deactivateUser);
router.get('/:userId/export', validateUserId, instagramUsersController.exportUserData);

export default router;
