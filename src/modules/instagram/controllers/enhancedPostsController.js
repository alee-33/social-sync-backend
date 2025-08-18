import { instagramPostsService } from '../services/enhancedPostsService.js';
import { instagramAuthService } from '../services/enhancedAuthService.js';
import { successResponse, errorResponse } from '../../../shared/utils/response.js';


export class InstagramPostsController {
  // Create media container
  async createContainer(req, res) {
    try {
      const { userId } = req.params;
      const mediaData = req.body;

      const container = await instagramPostsService.createMediaContainer(userId, mediaData);
      
      return successResponse(res, container, 'Media container created successfully');
    } catch (error) {
      console.error('Create container error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  } 

    // Get all user media (media feed)
  async getUserMedia(req, res) {
    try {
      const { userId } = req.params;
      const media = await instagramPostsService.getUserMedia(userId);
      // Return only the array, not the full object
      return successResponse(res, media.data, 'User media retrieved');
    } catch (error) {
      console.error('Get user media error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Create carousel container
  async createCarouselContainer(req, res) {
    try {
      const { userId } = req.params;
      const carouselData = req.body;

      const container = await instagramPostsService.createCarouselContainer(userId, carouselData);
      
      return successResponse(res, container, 'Carousel container created successfully');
    } catch (error) {
      console.error('Create carousel container error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Check container status
  async checkContainerStatus(req, res) {
    try {
      const { userId, containerId } = req.params;

      const status = await instagramPostsService.checkContainerStatus(userId, containerId);
      
      return successResponse(res, status, 'Container status retrieved');
    } catch (error) {
      console.error('Check container status error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Publish media
  async publishMedia(req, res) {
    try {
      const { userId, containerId } = req.params;

      const result = await instagramPostsService.publishMedia(userId, containerId);
      
      return successResponse(res, result, 'Media published successfully');
    } catch (error) {
      console.error('Publish media error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get publishing rate limit
  async getPublishingLimit(req, res) {
    try {
      const { userId } = req.params;

      const limit = await instagramPostsService.getPublishingLimit(userId);
      
      return successResponse(res, limit, 'Publishing limit retrieved');
    } catch (error) {
      console.error('Get publishing limit error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Publish single image post
  async publishImagePost(req, res) {
    try {
      const { userId } = req.params;
      const postData = req.body;

      const result = await instagramPostsService.publishImagePost(userId, postData);
      
      return successResponse(res, result, 'Image post published successfully');
    } catch (error) {
      console.error('Publish image post error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Publish video post
  async publishVideoPost(req, res) {
    try {
      const { userId } = req.params;
      const postData = req.body;

      const result = await instagramPostsService.publishVideoPost(userId, postData);
      
      return successResponse(res, result, 'Video post published successfully');
    } catch (error) {
      console.error('Publish video post error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Publish Reels post
  async publishReelsPost(req, res) {
    try {
      const { userId } = req.params;
      const reelsData = req.body;

      const result = await instagramPostsService.publishReelsPost(userId, reelsData);
      
      return successResponse(res, result, 'Reels post published successfully');
    } catch (error) {
      console.error('Publish Reels post error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Publish carousel post
  async publishCarouselPost(req, res) {
    try {
      const { userId } = req.params;
      const carouselData = req.body;

      const result = await instagramPostsService.publishCarouselPost(userId, carouselData);
      
      return successResponse(res, result, 'Carousel post published successfully');
    } catch (error) {
      console.error('Publish carousel post error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get media details
  async getMediaDetails(req, res) {
    try {
      const { userId, mediaId } = req.params;

      const details = await instagramPostsService.getMediaDetails(userId, mediaId);
      
      return successResponse(res, details, 'Media details retrieved');
    } catch (error) {
      console.error('Get media details error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Upload video for resumable upload
  async uploadVideo(req, res) {
    try {
      const { userId, containerId } = req.params;
      const { file_path, file_url, file_size } = req.body;

      // Get user access token
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      const result = await instagramPostsService.uploadVideo(containerId, {
        file_path,
        file_url,
        file_size
      }, accessToken);
      
      return successResponse(res, result, 'Video uploaded successfully');
    } catch (error) {
      console.error('Upload video error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Batch publish multiple posts
  async batchPublish(req, res) {
    try {
      const { userId } = req.params;
      const { posts } = req.body;

      if (!Array.isArray(posts) || posts.length === 0) {
        return errorResponse(res, 'Posts array is required and cannot be empty', 400);
      }

      // Check rate limit first
      const rateLimit = await instagramPostsService.getPublishingLimit(userId);
      const currentUsage = rateLimit.data?.[0]?.current_usage || 0;
      const remaining = 100 - currentUsage;

      if (posts.length > remaining) {
        return errorResponse(res, `Cannot publish ${posts.length} posts. Only ${remaining} posts remaining in rate limit.`, 400);
      }

      const results = [];
      const errors = [];

      for (let i = 0; i < posts.length; i++) {
        const post = posts[i];
        try {
          let result;

          switch (post.type) {
            case 'image':
              result = await instagramPostsService.publishImagePost(userId, post.data);
              break;
            case 'video':
              result = await instagramPostsService.publishVideoPost(userId, post.data);
              break;
            case 'reels':
              result = await instagramPostsService.publishReelsPost(userId, post.data);
              break;
            case 'carousel':
              result = await instagramPostsService.publishCarouselPost(userId, post.data);
              break;
            default:
              throw new Error(`Unsupported post type: ${post.type}`);
          }

          results.push({
            index: i,
            success: true,
            result
          });

          // Small delay between posts to avoid rate limiting
          if (i < posts.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 2000));
          }
        } catch (error) {
          errors.push({
            index: i,
            error: error.message,
            post_data: post
          });
        }
      }

      return successResponse(res, {
        total_posts: posts.length,
        successful_posts: results.length,
        failed_posts: errors.length,
        results,
        errors
      }, 'Batch publish completed');
    } catch (error) {
      console.error('Batch publish error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }
}

export const instagramPostsController = new InstagramPostsController();
export default instagramPostsController;
