import express from 'express';
import { facebookCommentsController } from '../controllers/commentsController.js';
import { validateUserId } from '../../../shared/middleware/validation.js';

const router = express.Router();

// Comment management routes
router.get('/post/:userId/:postId', validateUserId, facebookCommentsController.getPostComments);
router.post('/post/:userId/:postId', validateUserId, facebookCommentsController.createComment);
router.post('/post/:userId/:postId/generate', validateUserId, facebookCommentsController.generateComment);

// Individual comment operations
router.get('/:userId/:commentId', validateUserId, facebookCommentsController.getComment);
router.delete('/:userId/:commentId', validateUserId, facebookCommentsController.deleteComment);
router.post('/:userId/:commentId/reply', validateUserId, facebookCommentsController.replyToComment);
router.post('/:userId/:commentId/like', validateUserId, facebookCommentsController.likeComment);
router.delete('/:userId/:commentId/like', validateUserId, facebookCommentsController.unlikeComment);

// Content generation routes
router.post('/generate/content', facebookCommentsController.generateCommentContent);

export default router;
