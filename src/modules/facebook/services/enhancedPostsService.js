import { facebookApiClient } from '../../../shared/utils/apiClient.js';
import { rateLimitService } from '../../../shared/services/rateLimitService.js';
import { auditService } from '../../../shared/services/auditService.js';
import { FacebookAccount } from '../../../shared/models/FacebookAccount.js';
import { Post } from '../../../shared/models/Post.js';

/**
 * Production-Grade Facebook Posts Service
 * Enhanced with rate limiting, error handling, and audit logging
 */
class EnhancedFacebookPostsService {
  constructor() {
    this.apiClient = facebookApiClient;
  }

  /**
   * Publish a post to Facebook Page
   */
  async publishPost(pageId, pageAccessToken, message, imageUrl = null) {
    try {
      let url = `${pageId}/feed`;
      let data = { 
        message, 
        access_token: pageAccessToken 
      };

      // If image is provided, use photos endpoint
      if (imageUrl) {
        url = `${pageId}/photos`;
        data = { 
          url: imageUrl, 
          caption: message, 
          access_token: pageAccessToken 
        };
      }

      const response = await this.apiClient.post(url, data);
      return response;
    } catch (error) {
      console.error('Publish post error:', error);
      throw new Error(`Failed to publish Facebook post: ${error.message}`);
    }
  }

  /**
   * Create and publish post for a user
   */
  async createPost({ userId, message, imageUrl = null, scheduledAt = null, aiGenerated = false }) {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'facebook', 'post');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }
      
      // Get user authentication data
      const account = await FacebookAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Facebook');
      }

      // Get access token
      const pageAccessToken = account.getPageAccessToken();

      // Create post record
      const post = new Post({
        userId,
        platform: 'facebook',
        content: {
          text: message,
          hashtags: this.extractHashtags(message),
          mentions: this.extractMentions(message)
        },
        media: imageUrl ? {
          type: 'image',
          items: [{
            mediaType: 'image',
            url: imageUrl
          }]
        } : { type: 'text' },
        publishing: {
          status: scheduledAt ? 'scheduled' : 'publishing',
          scheduledAt: scheduledAt
        },
        aiGeneration: {
          isGenerated: aiGenerated
        }
      });

      await post.save();

      try {
        // Publish the post
        const result = await this.publishPost(
          account.pageId, 
          pageAccessToken, 
          message, 
          imageUrl
        );

        // Update post with platform ID
        post.platformPostId = result.id;
        post.publishing.status = 'published';
        post.publishing.publishedAt = new Date();
        await post.save();

        // Update account statistics
        await account.updatePublishingStats();

        // Record API usage
        await rateLimitService.recordApiCall(userId, 'facebook', 'post');

        // Log audit event
        await auditService.logContentEvent('post_published', {
          userId,
          email: account.userId // You might want to get actual email
        }, {
          postId: post._id,
          platformPostId: result.id,
          platform: 'facebook',
          type: imageUrl ? 'image' : 'text',
          isScheduled: !!scheduledAt,
          aiGenerated
        });

        return {
          success: true,
          postId: result.id,
          internalPostId: post._id,
          message: 'Post published successfully',
          platform: 'facebook'
        };
      } catch (error) {
        // Mark post as failed
        post.publishing.status = 'failed';
        post.publishing.failureReason = error.message;
        await post.save();

        throw error;
      }
    } catch (error) {
      console.error('Create post error:', error);
      throw error;
    }
  }

  /**
   * Get post by ID
   */
  async getPost(userId, postId, fields = 'id,message,created_time,permalink_url') {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'facebook', 'api_call');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await FacebookAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Facebook');
      }

      const pageAccessToken = account.getPageAccessToken();

      // Fetch post from Facebook Graph API
      const response = await this.apiClient.get(postId, {
        fields,
        access_token: pageAccessToken
      });

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'facebook', 'api_call');

      return response;
    } catch (error) {
      console.error('Get post error:', error);
      throw new Error(`Failed to fetch post: ${error.message}`);
    }
  }

  /**
   * Get all posts for a user
   */
  async getUserPosts(userId, limit = 10) {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'facebook', 'api_call');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await FacebookAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Facebook');
      }

      const pageAccessToken = account.getPageAccessToken();

      // Get posts from Facebook API
      const response = await this.apiClient.get(`${account.pageId}/posts`, {
        limit,
        fields: 'id,message,created_time,permalink_url,likes.summary(true),comments.summary(true)',
        access_token: pageAccessToken
      });

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'facebook', 'api_call');

      return response.data || [];
    } catch (error) {
      console.error('Get user posts error:', error);
      throw new Error(`Failed to fetch user posts: ${error.message}`);
    }
  }

  /**
   * Delete a post
   */
  async deletePost(userId, postId) {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'facebook', 'api_call');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await FacebookAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Facebook');
      }

      const pageAccessToken = account.getPageAccessToken();

      // Delete post from Facebook
      await this.apiClient.delete(postId, {
        access_token: pageAccessToken
      });

      // Update local post record
      const post = await Post.findOne({ userId, platformPostId: postId, platform: 'facebook' });
      if (post) {
        await post.softDelete();
      }

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'facebook', 'api_call');

      // Log audit event
      await auditService.logContentEvent('post_deleted', {
        userId,
        email: account.userId
      }, {
        postId: post?._id,
        platformPostId: postId,
        platform: 'facebook'
      });

      return { success: true, message: 'Post deleted successfully' };
    } catch (error) {
      console.error('Delete post error:', error);
      throw new Error(`Failed to delete post: ${error.message}`);
    }
  }

  /**
   * Update a post
   */
  async updatePost(userId, postId, message) {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'facebook', 'api_call');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await FacebookAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Facebook');
      }

      const pageAccessToken = account.getPageAccessToken();

      // Update post on Facebook
      const response = await this.apiClient.post(postId, {
        message,
        access_token: pageAccessToken
      });

      // Update local post record
      const post = await Post.findOne({ userId, platformPostId: postId, platform: 'facebook' });
      if (post) {
        post.content.text = message;
        post.content.hashtags = this.extractHashtags(message);
        post.content.mentions = this.extractMentions(message);
        await post.save();
      }

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'facebook', 'api_call');

      // Log audit event
      await auditService.logContentEvent('post_updated', {
        userId,
        email: account.userId
      }, {
        postId: post?._id,
        platformPostId: postId,
        platform: 'facebook'
      });

      return response;
    } catch (error) {
      console.error('Update post error:', error);
      throw new Error(`Failed to update post: ${error.message}`);
    }
  }

  /**
   * Get post insights
   */
  async getPostInsights(userId, postId) {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'facebook', 'api_call');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await FacebookAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Facebook');
      }

      const pageAccessToken = account.getPageAccessToken();

      // Get insights from Facebook API
      const response = await this.apiClient.get(`${postId}/insights`, {
        metric: 'post_impressions,post_engaged_users,post_reactions_by_type_total',
        access_token: pageAccessToken
      });

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'facebook', 'api_call');

      return response.data || [];
    } catch (error) {
      console.error('Get post insights error:', error);
      throw new Error(`Failed to fetch post insights: ${error.message}`);
    }
  }

  /**
   * Schedule a post
   */
  async schedulePost({ userId, message, imageUrl = null, scheduledAt, aiGenerated = false }) {
    try {
      const account = await FacebookAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Facebook');
      }

      // Create scheduled post record
      const post = new Post({
        userId,
        platform: 'facebook',
        content: {
          text: message,
          hashtags: this.extractHashtags(message),
          mentions: this.extractMentions(message)
        },
        media: imageUrl ? {
          type: 'image',
          items: [{
            mediaType: 'image',
            url: imageUrl
          }]
        } : { type: 'text' },
        publishing: {
          status: 'scheduled',
          scheduledAt: new Date(scheduledAt)
        },
        aiGeneration: {
          isGenerated: aiGenerated
        }
      });

      await post.save();

      // Log audit event
      await auditService.logContentEvent('post_scheduled', {
        userId,
        email: account.userId
      }, {
        postId: post._id,
        platform: 'facebook',
        type: imageUrl ? 'image' : 'text',
        scheduledAt: new Date(scheduledAt),
        aiGenerated
      });

      return {
        success: true,
        postId: post._id,
        message: 'Post scheduled successfully',
        scheduledAt: new Date(scheduledAt)
      };
    } catch (error) {
      console.error('Schedule post error:', error);
      throw error;
    }
  }

  /**
   * Get rate limit status
   */
  async getRateLimitStatus(userId) {
    return await rateLimitService.getRateLimitStatus(userId, 'facebook');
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

export const enhancedFacebookPostsService = new EnhancedFacebookPostsService();
export default enhancedFacebookPostsService;
