
import express from 'express';
// The import path has been corrected to use enhancedPostsController.js
import { instagramPostsController } from '../controllers/enhancedPostsController.js';
import { validateUserId } from '../../../shared/middleware/validation.js';

const router = express.Router();

// Modern route for fetching all user media (for consistency with frontend)
router.get('/:userId/media', validateUserId, instagramPostsController.getUserMedia);

// Post creation routes
router.post('/:userId/photo', validateUserId, instagramPostsController.publishImagePost);
router.post('/:userId/video', validateUserId, instagramPostsController.publishVideoPost);
router.post('/:userId/carousel', validateUserId, instagramPostsController.publishCarouselPost);
router.post('/:userId/reel', validateUserId, instagramPostsController.publishReelsPost);

// Advanced media management
router.post('/:userId/media-container', validateUserId, instagramPostsController.createContainer);
router.post('/:userId/media-publish', validateUserId, instagramPostsController.publishMedia);

// Media retrieval
router.get('/:userId', validateUserId, instagramPostsController.getUserMedia);
router.get('/:userId/:mediaId', validateUserId, instagramPostsController.getMediaDetails);

// Container status and upload management
router.get('/container/:containerId/status', instagramPostsController.checkContainerStatus);
router.post('/rupload/:containerId', instagramPostsController.uploadVideo);

// Content generation routes
// These functions may not exist in the controller. Uncomment and implement if needed.
// router.post('/generate/caption', instagramPostsController.generateCaption);
// router.post('/generate/reel-caption', instagramPostsController.generateReelCaption);
// router.post('/generate/hashtags', instagramPostsController.generateHashtags);

// Media management
// router.delete('/:userId/:mediaId/records', validateUserId, instagramPostsController.removeMediaFromRecords);

export default router;
