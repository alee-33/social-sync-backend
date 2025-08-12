import express from 'express';
import { instagramPostsController } from '../controllers/postsController.js';
import { validateUserId } from '../../../shared/middleware/validation.js';

const router = express.Router();

// Post creation routes
router.post('/:userId/photo', validateUserId, instagramPostsController.createPhotoPost);
router.post('/:userId/video', validateUserId, instagramPostsController.createVideoPost);
router.post('/:userId/carousel', validateUserId, instagramPostsController.createCarouselPost);
router.post('/:userId/reel', validateUserId, instagramPostsController.createReel);

// Advanced media management
router.post('/:userId/media-container', validateUserId, instagramPostsController.createMediaContainer);
router.post('/:userId/media-publish', validateUserId, instagramPostsController.publishMediaContainer);

// Media retrieval
router.get('/:userId', validateUserId, instagramPostsController.getUserMedia);
router.get('/:userId/:mediaId', validateUserId, instagramPostsController.getMedia);

// Container status and upload management
router.get('/container/:containerId/status', instagramPostsController.getContainerStatus);
router.post('/rupload/:containerId', instagramPostsController.proxyResumableUpload);

// Content generation routes
router.post('/generate/caption', instagramPostsController.generateCaption);
router.post('/generate/reel-caption', instagramPostsController.generateReelCaption);
router.post('/generate/hashtags', instagramPostsController.generateHashtags);

// Media management
router.delete('/:userId/:mediaId/records', validateUserId, instagramPostsController.removeMediaFromRecords);

export default router;
