import { instagramPostsService } from '../services/postsService.js';
import { instagramAgent } from '../agents/instagramAgent.js';
import { successResponse, errorResponse } from '../../../shared/utils/response.js';

export class InstagramPostsController {
  // Create a photo post
  async createPhotoPost(req, res) {
    try {
      const { userId } = req.params;
      const { topic, imageUrl, style, hashtags, audience } = req.body;

      if (!imageUrl) {
        return errorResponse(res, 'Image URL is required for photo posts', 400);
      }

      let caption;
      if (topic) {
        // Generate caption using AI agent
        const result = await instagramAgent.generateCaption({
          topic,
          imageUrl,
          style,
          hashtags,
          audience
        });
        caption = result.caption;
      } else if (req.body.caption) {
        caption = req.body.caption;
      } else {
        return errorResponse(res, 'Either topic or caption is required', 400);
      }

      // Create and publish the photo post
      const result = await instagramPostsService.publishPhoto({
        userId,
        imageUrl,
        caption
      });

      return successResponse(res, result, 'Photo post created successfully', 201);
    } catch (error) {
      console.error('Create photo post error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Create a video post
  async createVideoPost(req, res) {
    try {
      const { userId } = req.params;
      const { topic, videoUrl, thumbnailUrl, style, hashtags, audience } = req.body;

      if (!videoUrl) {
        return errorResponse(res, 'Video URL is required for video posts', 400);
      }

      let caption;
      if (topic) {
        // Generate caption using AI agent
        const result = await instagramAgent.generateCaption({
          topic,
          imageUrl: videoUrl,
          style,
          hashtags,
          audience
        });
        caption = result.caption;
      } else if (req.body.caption) {
        caption = req.body.caption;
      } else {
        return errorResponse(res, 'Either topic or caption is required', 400);
      }

      // Create and publish the video post
      const result = await instagramPostsService.publishVideo({
        userId,
        videoUrl,
        caption,
        thumbnail_url: thumbnailUrl
      });

      return successResponse(res, result, 'Video post created successfully', 201);
    } catch (error) {
      console.error('Create video post error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Create carousel post
  async createCarouselPost(req, res) {
    try {
      const { userId } = req.params;
      const { topic, items, style, hashtags, audience } = req.body;

      if (!items || !Array.isArray(items) || items.length === 0) {
        return errorResponse(res, 'Items array is required for carousel posts', 400);
      }

      let caption;
      if (topic) {
        // Generate caption using AI agent
        const result = await instagramAgent.generateCaption({
          topic,
          style,
          hashtags,
          audience
        });
        caption = result.caption;
      } else if (req.body.caption) {
        caption = req.body.caption;
      } else {
        return errorResponse(res, 'Either topic or caption is required', 400);
      }

      // Create and publish the carousel post
      const result = await instagramPostsService.publishCarousel({
        userId,
        items,
        caption
      });

      return successResponse(res, result, 'Carousel post created successfully', 201);
    } catch (error) {
      console.error('Create carousel post error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Create Reel
  async createReel(req, res) {
    try {
      const { userId } = req.params;
      const { topic, videoUrl, duration, style, audience } = req.body;

      if (!videoUrl) {
        return errorResponse(res, 'Video URL is required for Reels', 400);
      }

      let caption;
      if (topic) {
        // Generate Reel caption using AI agent
        const result = await instagramAgent.generateReelCaption({
          topic,
          duration,
          style,
          audience
        });
        caption = result.caption;
      } else if (req.body.caption) {
        caption = req.body.caption;
      } else {
        return errorResponse(res, 'Either topic or caption is required', 400);
      }

      // Create media container for Reel
      const mediaContainer = await instagramPostsService.createMediaContainer(userId, {
        video_url: videoUrl,
        caption,
        media_type: 'REELS'
      });

      // Publish the Reel
      const result = await instagramPostsService.publishMedia(userId, mediaContainer.id);

      return successResponse(res, {
        success: true,
        mediaId: result.id,
        containerId: mediaContainer.id,
        result
      }, 'Reel created successfully', 201);
    } catch (error) {
      console.error('Create Reel error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Create media container (for advanced users)
  async createMediaContainer(req, res) {
    try {
      const { userId } = req.params;
      const mediaData = req.body;

      const result = await instagramPostsService.createMediaContainer(userId, mediaData);

      return successResponse(res, result, 'Media container created successfully', 201);
    } catch (error) {
      console.error('Create media container error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Publish media container
  async publishMediaContainer(req, res) {
    try {
      const { userId } = req.params;
      const { creation_id } = req.body;

      if (!creation_id) {
        return errorResponse(res, 'Creation ID is required', 400);
      }

      const result = await instagramPostsService.publishMedia(userId, creation_id);

      return successResponse(res, result, 'Media published successfully');
    } catch (error) {
      console.error('Publish media container error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get media details
  async getMedia(req, res) {
    try {
      const { userId, mediaId } = req.params;
      const { fields } = req.query;

      const media = await instagramPostsService.getMedia(userId, mediaId, fields);

      return successResponse(res, media, 'Media retrieved successfully');
    } catch (error) {
      console.error('Get media error:', error);
      return errorResponse(res, error.message, 404, error);
    }
  }

  // Get user's media
  async getUserMedia(req, res) {
    try {
      const { userId } = req.params;
      const { limit = 10, fields } = req.query;

      const media = await instagramPostsService.getUserMedia(userId, parseInt(limit), fields);

      return successResponse(res, {
        media,
        count: media.length
      }, 'User media retrieved successfully');
    } catch (error) {
      console.error('Get user media error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Check container status
  async getContainerStatus(req, res) {
    try {
      const { containerId } = req.params;
      const { userId } = req.query;

      if (!userId) {
        return errorResponse(res, 'User ID is required', 400);
      }

      const status = await instagramPostsService.getContainerStatus(userId, containerId);

      return successResponse(res, status, 'Container status retrieved successfully');
    } catch (error) {
      console.error('Get container status error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Proxy resumable upload
  async proxyResumableUpload(req, res) {
    try {
      const { containerId } = req.params;
      const { userId } = req.query;

      if (!userId) {
        return errorResponse(res, 'User ID is required', 400);
      }

      await instagramPostsService.proxyResumableUpload(userId, containerId, req, res);
    } catch (error) {
      console.error('Proxy resumable upload error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Generate content without posting
  async generateCaption(req, res) {
    try {
      const { topic, imageUrl, style, hashtags, audience } = req.body;

      if (!topic) {
        return errorResponse(res, 'Topic is required', 400);
      }

      const result = await instagramAgent.generateCaption({
        topic,
        imageUrl,
        style,
        hashtags,
        audience
      });

      return successResponse(res, result, 'Caption generated successfully');
    } catch (error) {
      console.error('Generate caption error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Generate Reel caption
  async generateReelCaption(req, res) {
    try {
      const { topic, duration, style, audience } = req.body;

      if (!topic) {
        return errorResponse(res, 'Topic is required', 400);
      }

      const result = await instagramAgent.generateReelCaption({
        topic,
        duration,
        style,
        audience
      });

      return successResponse(res, result, 'Reel caption generated successfully');
    } catch (error) {
      console.error('Generate Reel caption error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Generate hashtags
  async generateHashtags(req, res) {
    try {
      const { topic, niche, count = 10 } = req.body;

      if (!topic) {
        return errorResponse(res, 'Topic is required', 400);
      }

      const result = await instagramAgent.generateHashtags({
        topic,
        niche,
        count
      });

      return successResponse(res, result, 'Hashtags generated successfully');
    } catch (error) {
      console.error('Generate hashtags error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Remove media from records
  async removeMediaFromRecords(req, res) {
    try {
      const { userId, mediaId } = req.params;

      const result = await instagramPostsService.removeMediaFromRecords(userId, mediaId);

      return successResponse(res, result, 'Media removed from records successfully');
    } catch (error) {
      console.error('Remove media from records error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }
}

export const instagramPostsController = new InstagramPostsController();
export default instagramPostsController;
