import express from 'express';
import { facebookPostsController } from '../controllers/postsController.js';
import { validateUserId, validatePostData } from '../../../shared/middleware/validation.js';

const router = express.Router();

// Post management routes
router.post('/:userId', validateUserId, validatePostData, facebookPostsController.createPost);
router.post('/:userId/custom', validateUserId, facebookPostsController.createCustomPost);
router.get('/:userId', validateUserId, facebookPostsController.getUserPosts);
router.get('/:userId/:postId', validateUserId, facebookPostsController.getPost);
router.put('/:userId/:postId', validateUserId, facebookPostsController.updatePost);
router.delete('/:userId/:postId', validateUserId, facebookPostsController.deletePost);

// Content generation routes
router.post('/generate/content', facebookPostsController.generatePostContent);

// Future feature: Post scheduling
router.post('/:userId/schedule', validateUserId, facebookPostsController.schedulePost);

export default router;
