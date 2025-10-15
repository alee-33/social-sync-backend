import { instagramApiClient, instagramUploadClient } from '../../../shared/utils/apiClient.js';
import { rateLimitService } from '../../../shared/services/rateLimitService.js';
import { auditService } from '../../../shared/services/auditService.js';
import { InstagramAccount } from '../../../shared/models/InstagramAccount.js';
import { Post } from '../../../shared/models/Post.js';
import FormData from 'form-data';
import fs from 'fs';

/**
 * Production-Grade Instagram Posts Service
 * Enhanced with rate limiting, error handling, and audit logging
 */
class ProductionInstagramPostsService {
  constructor() {
    this.apiClient = instagramApiClient;
    this.uploadClient = instagramUploadClient;
  }

  /**
   * Publish an image post to Instagram
   */
  async publishImagePost(userId, imageUrl, caption = '') {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'instagram', 'post');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await InstagramAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Instagram');
      }

      const accessToken = account.getAccessToken();
      const accountId = account.accountId;

      // Create post record
      const post = new Post({
        userId,
        platform: 'instagram',
        content: {
          text: caption,
          hashtags: this.extractHashtags(caption),
          mentions: this.extractMentions(caption)
        },
        media: {
          type: 'image',
          items: [{
            mediaType: 'image',
            url: imageUrl
          }]
        },
        publishing: {
          status: 'publishing'
        }
      });

      await post.save();

      try {
        // Step 1: Create media container
        const containerResponse = await this.apiClient.post(`${accountId}/media`, {
          image_url: imageUrl,
          caption: caption,
          access_token: accessToken
        });

        const containerId = containerResponse.id;

        // Step 2: Publish the container
        const publishResponse = await this.apiClient.post(`${accountId}/media_publish`, {
          creation_id: containerId,
          access_token: accessToken
        });

        // Update post with platform ID
        post.platformPostId = publishResponse.id;
        post.publishing.status = 'published';
        post.publishing.publishedAt = new Date();
        await post.save();

        // Update account statistics
        await account.updatePublishingStats();

        // Record API usage
        await rateLimitService.recordApiCall(userId, 'instagram', 'post');

        // Log audit event
        await auditService.logContentEvent('post_published', {
          userId,
          email: account.userId
        }, {
          postId: post._id,
          platformPostId: publishResponse.id,
          platform: 'instagram',
          type: 'image'
        });

        return {
          success: true,
          postId: publishResponse.id,
          internalPostId: post._id,
          message: 'Image post published successfully',
          platform: 'instagram'
        };
      } catch (error) {
        // Mark post as failed
        post.publishing.status = 'failed';
        post.publishing.failureReason = error.message;
        await post.save();

        throw error;
      }
    } catch (error) {
      console.error('Publish image post error:', error);
      throw error;
    }
  }

  /**
   * Publish a video post to Instagram
   */
  async publishVideoPost(userId, videoUrl, caption = '') {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'instagram', 'post');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await InstagramAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Instagram');
      }

      const accessToken = account.getAccessToken();
      const accountId = account.accountId;

      // Create post record
      const post = new Post({
        userId,
        platform: 'instagram',
        content: {
          text: caption,
          hashtags: this.extractHashtags(caption),
          mentions: this.extractMentions(caption)
        },
        media: {
          type: 'video',
          items: [{
            mediaType: 'video',
            url: videoUrl
          }]
        },
        publishing: {
          status: 'publishing'
        }
      });

      await post.save();

      try {
        // Step 1: Create media container
        const containerResponse = await this.apiClient.post(`${accountId}/media`, {
          media_type: 'VIDEO',
          video_url: videoUrl,
          caption: caption,
          access_token: accessToken
        });

        const containerId = containerResponse.id;

        // Step 2: Publish the container
        const publishResponse = await this.apiClient.post(`${accountId}/media_publish`, {
          creation_id: containerId,
          access_token: accessToken
        });

        // Update post with platform ID
        post.platformPostId = publishResponse.id;
        post.publishing.status = 'published';
        post.publishing.publishedAt = new Date();
        await post.save();

        // Update account statistics
        await account.updatePublishingStats();

        // Record API usage
        await rateLimitService.recordApiCall(userId, 'instagram', 'post');

        // Log audit event
        await auditService.logContentEvent('post_published', {
          userId,
          email: account.userId
        }, {
          postId: post._id,
          platformPostId: publishResponse.id,
          platform: 'instagram',
          type: 'video'
        });

        return {
          success: true,
          postId: publishResponse.id,
          internalPostId: post._id,
          message: 'Video post published successfully',
          platform: 'instagram'
        };
      } catch (error) {
        // Mark post as failed
        post.publishing.status = 'failed';
        post.publishing.failureReason = error.message;
        await post.save();

        throw error;
      }
    } catch (error) {
      console.error('Publish video post error:', error);
      throw error;
    }
  }

  /**
   * Publish a carousel post to Instagram
   */
  async publishCarouselPost(userId, mediaItems, caption = '') {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'instagram', 'post');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      if (mediaItems.length < 2 || mediaItems.length > 10) {
        throw new Error('Carousel posts must have between 2 and 10 media items');
      }

      const account = await InstagramAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Instagram');
      }

      const accessToken = account.getAccessToken();
      const accountId = account.accountId;

      // Create post record
      const post = new Post({
        userId,
        platform: 'instagram',
        content: {
          text: caption,
          hashtags: this.extractHashtags(caption),
          mentions: this.extractMentions(caption)
        },
        media: {
          type: 'carousel',
          items: mediaItems
        },
        publishing: {
          status: 'publishing'
        }
      });

      await post.save();

      try {
        // Step 1: Create media containers for each item
        const containerIds = [];
        for (const item of mediaItems) {
          const containerData = {
            media_type: item.mediaType.toUpperCase(),
            access_token: accessToken
          };

          if (item.mediaType === 'image') {
            containerData.image_url = item.url;
          } else if (item.mediaType === 'video') {
            containerData.video_url = item.url;
          }

          if (item.caption) {
            containerData.caption = item.caption;
          }

          const containerResponse = await this.apiClient.post(`${accountId}/media`, containerData);
          containerIds.push(containerResponse.id);
        }

        // Step 2: Create carousel container
        const carouselResponse = await this.apiClient.post(`${accountId}/media`, {
          media_type: 'CAROUSEL',
          children: containerIds.join(','),
          caption: caption,
          access_token: accessToken
        });

        const carouselContainerId = carouselResponse.id;

        // Step 3: Publish the carousel
        const publishResponse = await this.apiClient.post(`${accountId}/media_publish`, {
          creation_id: carouselContainerId,
          access_token: accessToken
        });

        // Update post with platform ID
        post.platformPostId = publishResponse.id;
        post.publishing.status = 'published';
        post.publishing.publishedAt = new Date();
        await post.save();

        // Update account statistics
        await account.updatePublishingStats();

        // Record API usage
        await rateLimitService.recordApiCall(userId, 'instagram', 'post');

        // Log audit event
        await auditService.logContentEvent('post_published', {
          userId,
          email: account.userId
        }, {
          postId: post._id,
          platformPostId: publishResponse.id,
          platform: 'instagram',
          type: 'carousel',
          itemCount: mediaItems.length
        });

        return {
          success: true,
          postId: publishResponse.id,
          internalPostId: post._id,
          message: 'Carousel post published successfully',
          platform: 'instagram'
        };
      } catch (error) {
        // Mark post as failed
        post.publishing.status = 'failed';
        post.publishing.failureReason = error.message;
        await post.save();

        throw error;
      }
    } catch (error) {
      console.error('Publish carousel post error:', error);
      throw error;
    }
  }

  /**
   * Get user media
   */
  async getUserMedia(userId, limit = 25) {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'instagram', 'api_call');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await InstagramAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Instagram');
      }

      const accessToken = account.getAccessToken();
      const accountId = account.accountId;

      const response = await this.apiClient.get(`${accountId}/media`, {
        fields: 'id,media_type,media_url,thumbnail_url,caption,timestamp,permalink,like_count,comments_count',
        limit,
        access_token: accessToken
      });

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'instagram', 'api_call');

      return response.data || [];
    } catch (error) {
      console.error('Get user media error:', error);
      throw new Error(`Failed to fetch user media: ${error.message}`);
    }
  }

  /**
   * Get specific media
   */
  async getMedia(userId, mediaId) {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'instagram', 'api_call');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await InstagramAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Instagram');
      }

      const accessToken = account.getAccessToken();

      const response = await this.apiClient.get(mediaId, {
        fields: 'id,media_type,media_url,thumbnail_url,caption,timestamp,permalink,like_count,comments_count,insights',
        access_token: accessToken
      });

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'instagram', 'api_call');

      return response;
    } catch (error) {
      console.error('Get media error:', error);
      throw new Error(`Failed to fetch media: ${error.message}`);
    }
  }

  /**
   * Get media insights
   */
  async getMediaInsights(userId, mediaId) {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'instagram', 'api_call');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await InstagramAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Instagram');
      }

      const accessToken = account.getAccessToken();

      const response = await this.apiClient.get(`${mediaId}/insights`, {
        metric: 'impressions,reach,likes,comments,saves,shares',
        access_token: accessToken
      });

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'instagram', 'api_call');

      return response.data || [];
    } catch (error) {
      console.error('Get media insights error:', error);
      throw new Error(`Failed to fetch media insights: ${error.message}`);
    }
  }

  /**
   * Delete media
   */
  async deleteMedia(userId, mediaId) {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'instagram', 'api_call');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await InstagramAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Instagram');
      }

      const accessToken = account.getAccessToken();

      // Delete media from Instagram
      await this.apiClient.delete(mediaId, {
        access_token: accessToken
      });

      // Update local post record
      const post = await Post.findOne({ userId, platformPostId: mediaId, platform: 'instagram' });
      if (post) {
        await post.softDelete();
      }

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'instagram', 'api_call');

      // Log audit event
      await auditService.logContentEvent('post_deleted', {
        userId,
        email: account.userId
      }, {
        postId: post?._id,
        platformPostId: mediaId,
        platform: 'instagram'
      });

      return { success: true, message: 'Media deleted successfully' };
    } catch (error) {
      console.error('Delete media error:', error);
      throw new Error(`Failed to delete media: ${error.message}`);
    }
  }

  /**
   * Get rate limit status
   */
  async getRateLimitStatus(userId) {
    return await rateLimitService.getRateLimitStatus(userId, 'instagram');
  }

  /**
   * Extract hashtags from text
   */
  extractHashtags(text) {
    if (!text) return [];
    const hashtags = text.match(/#\w+/g);
    return hashtags ? hashtags.map(tag => tag.toLowerCase()) : [];
  }

  /**
   * Extract mentions from text
   */
  extractMentions(text) {
    if (!text) return [];
    const mentions = text.match(/@\w+/g);
    return mentions ? mentions.map(mention => mention.toLowerCase()) : [];
  }
}

export const productionInstagramPostsService = new ProductionInstagramPostsService();
export default productionInstagramPostsService;
