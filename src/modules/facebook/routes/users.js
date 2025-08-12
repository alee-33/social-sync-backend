import express from 'express';
import { facebookUsersController } from '../controllers/usersController.js';
import { validateUserId } from '../../../shared/middleware/validation.js';

const router = express.Router();

// Facebook API user data routes
router.get('/facebook-details', facebookUsersController.getFacebookUserDetails);
router.get('/page-details', facebookUsersController.getPageDetails);

// Stored user data management
router.get('/:userId', validateUserId, facebookUsersController.getUser);
router.put('/:userId', validateUserId, facebookUsersController.updateUser);
router.delete('/:userId', validateUserId, facebookUsersController.deleteUser);

// User analytics and insights
router.get('/:userId/stats', validateUserId, facebookUsersController.getUserStats);
router.get('/:userId/activity', validateUserId, facebookUsersController.getUserActivity);

// Account management
router.post('/:userId/deactivate', validateUserId, facebookUsersController.deactivateUser);
router.get('/:userId/export', validateUserId, facebookUsersController.exportUserData);

export default router;
