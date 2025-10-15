import { instagramApiClient } from '../../../shared/utils/apiClient.js';
import { rateLimitService } from '../../../shared/services/rateLimitService.js';
import { auditService } from '../../../shared/services/auditService.js';
import { InstagramAccount } from '../../../shared/models/InstagramAccount.js';
import { Comment } from '../../../shared/models/Comment.js';
   
/**
 * Production-Grade Instagram Comments Service
 * Enhanced with rate limiting, error handling, and audit logging
 */
class ProductionInstagramCommentsService {
  constructor() {
    this.apiClient = instagramApiClient;
  }

  /**
   * Get comments on a media object
   */
  async getMediaComments(userId, mediaId, options = {}) {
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

      const {
        limit = 25,
        before = null,
        after = null,
        fields = 'id,text,timestamp,username,from,like_count,hidden,replies{id,text,timestamp,username,from}'
      } = options;

      const params = {
        fields,
        limit,
        access_token: accessToken
      };

      if (before) params.before = before;
      if (after) params.after = after;

      const response = await this.apiClient.get(`${mediaId}/comments`, params);

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'instagram', 'api_call');

      return {
        mediaId,
        comments: response.data || [],
        paging: response.paging || {}
      };
    } catch (error) {
      console.error('Get media comments error:', error);
      throw new Error(`Failed to get media comments: ${error.message}`);
    }
  }

  /**
   * Create a comment on a media object
   */
  async createComment(userId, mediaId, message) {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'instagram', 'comment');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await InstagramAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Instagram');
      }

      const accessToken = account.getAccessToken();

      // Create comment record
      const comment = new Comment({
        userId,
        platform: 'instagram',
        platformCommentId: 'pending',
        content: {
          text: message,
          hashtags: this.extractHashtags(message),
          mentions: this.extractMentions(message)
        },
        moderation: {
          status: 'visible'
        }
      });

      await comment.save();

      try {
        // Create comment on Instagram
        const response = await this.apiClient.post(`${mediaId}/comments`, {
          message,
          access_token: accessToken
        });

        // Update comment with platform ID
        comment.platformCommentId = response.id;
        await comment.save();

        // Record API usage
        await rateLimitService.recordApiCall(userId, 'instagram', 'comment');

        // Log audit event
        await auditService.logContentEvent('comment_created', {
          userId,
          email: account.userId
        }, {
          commentId: comment._id,
          platformCommentId: response.id,
          platform: 'instagram',
          mediaId
        });

        return {
          success: true,
          commentId: response.id,
          internalCommentId: comment._id,
          message: 'Comment created successfully'
        };
      } catch (error) {
        // Mark comment as failed
        comment.moderation.status = 'deleted';
        comment.moderation.reason = 'creation_failed';
        comment.moderation.failureReason = error.message;
        await comment.save();

        throw error;
      }
    } catch (error) {
      console.error('Create comment error:', error);
      throw error;
    }
  }

  /**
   * Reply to a comment
   */
  async replyToComment(userId, commentId, message) {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'instagram', 'comment');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await InstagramAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Instagram');
      }

      const accessToken = account.getAccessToken();

      // Create reply record
      const reply = new Comment({
        userId,
        platform: 'instagram',
        platformCommentId: 'pending',
        parentCommentId: commentId,
        content: {
          text: message,
          hashtags: this.extractHashtags(message),
          mentions: this.extractMentions(message)
        },
        moderation: {
          status: 'visible'
        }
      });

      await reply.save();

      try {
        // Create reply on Instagram
        const response = await this.apiClient.post(`${commentId}/replies`, {
          message,
          access_token: accessToken
        });

        // Update reply with platform ID
        reply.platformCommentId = response.id;
        await reply.save();

        // Record API usage
        await rateLimitService.recordApiCall(userId, 'instagram', 'comment');

        // Log audit event
        await auditService.logContentEvent('comment_created', {
          userId,
          email: account.userId
        }, {
          commentId: reply._id,
          platformCommentId: response.id,
          platform: 'instagram',
          parentCommentId: commentId
        });

        return {
          success: true,
          commentId: response.id,
          internalCommentId: reply._id,
          message: 'Reply created successfully'
        };
      } catch (error) {
        // Mark reply as failed
        reply.moderation.status = 'deleted';
        reply.moderation.reason = 'creation_failed';
        reply.moderation.failureReason = error.message;
        await reply.save();

        throw error;
      }
    } catch (error) {
      console.error('Reply to comment error:', error);
      throw error;
    }
  }

  /**
   * Delete a comment
   */
  async deleteComment(userId, commentId) {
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

      // Delete comment from Instagram
      await this.apiClient.delete(commentId, {
        access_token: accessToken
      });

      // Update local comment record
      const comment = await Comment.findOne({ userId, platformCommentId: commentId, platform: 'instagram' });
      if (comment) {
        await comment.delete('manual_deletion', 'admin');
      }

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'instagram', 'api_call');

      // Log audit event
      await auditService.logContentEvent('comment_deleted', {
        userId,
        email: account.userId
      }, {
        commentId: comment?._id,
        platformCommentId: commentId,
        platform: 'instagram'
      });

      return { success: true, message: 'Comment deleted successfully' };
    } catch (error) {
      console.error('Delete comment error:', error);
      throw new Error(`Failed to delete comment: ${error.message}`);
    }
  }

  /**
   * Hide a comment
   */
  async hideComment(userId, commentId, reason = 'inappropriate') {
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

      // Hide comment on Instagram
      await this.apiClient.post(commentId, {
        hide: true,
        access_token: accessToken
      });

      // Update local comment record
      const comment = await Comment.findOne({ userId, platformCommentId: commentId, platform: 'instagram' });
      if (comment) {
        await comment.hide(reason, 'admin');
      }

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'instagram', 'api_call');

      // Log audit event
      await auditService.logModerationEvent('content_hidden', {
        userId,
        email: account.userId
      }, {
        resourceType: 'comment',
        resourceId: commentId,
        action: 'hide',
        reason,
        automated: false
      });

      return { success: true, message: 'Comment hidden successfully' };
    } catch (error) {
      console.error('Hide comment error:', error);
      throw new Error(`Failed to hide comment: ${error.message}`);
    }
  }

  /**
   * Show a comment
   */
  async showComment(userId, commentId) {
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

      // Show comment on Instagram
      await this.apiClient.post(commentId, {
        hide: false,
        access_token: accessToken
      });

      // Update local comment record
      const comment = await Comment.findOne({ userId, platformCommentId: commentId, platform: 'instagram' });
      if (comment) {
        await comment.show('admin');
      }

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'instagram', 'api_call');

      // Log audit event
      await auditService.logModerationEvent('content_restored', {
        userId,
        email: account.userId
      }, {
        resourceType: 'comment',
        resourceId: commentId,
        action: 'show',
        automated: false
      });

      return { success: true, message: 'Comment shown successfully' };
    } catch (error) {
      console.error('Show comment error:', error);
      throw new Error(`Failed to show comment: ${error.message}`);
    }
  }

  /**
   * Get comment insights
   */
  async getCommentInsights(userId, commentId) {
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

      const response = await this.apiClient.get(commentId, {
        fields: 'id,text,timestamp,username,from,like_count,hidden',
        access_token: accessToken
      });

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'instagram', 'api_call');

      return response;
    } catch (error) {
      console.error('Get comment insights error:', error);
      throw new Error(`Failed to get comment insights: ${error.message}`);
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

export const productionInstagramCommentsService = new ProductionInstagramCommentsService();
export default productionInstagramCommentsService;
