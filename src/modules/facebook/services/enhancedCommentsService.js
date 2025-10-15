import { facebookApiClient } from '../../../shared/utils/apiClient.js';
import { rateLimitService } from '../../../shared/services/rateLimitService.js';
import { auditService } from '../../../shared/services/auditService.js';
import { FacebookAccount } from '../../../shared/models/FacebookAccount.js';
import { Comment } from '../../../shared/models/Comment.js';

/**
 * Production-Grade Facebook Comments Service
 * Enhanced with rate limiting, error handling, and audit logging
 */
class EnhancedFacebookCommentsService {
  constructor() {
    this.apiClient = facebookApiClient;
  }

  /**
   * Get comments on a post
   */
  async getPostComments(userId, postId, options = {}) {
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

      const {
        limit = 25,
        fields = 'id,message,created_time,from,like_count,comment_count,parent'
      } = options;

      const response = await this.apiClient.get(`${postId}/comments`, {
        fields,
        limit,
        access_token: pageAccessToken
      });

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'facebook', 'api_call');

      return {
        postId,
        comments: response.data || [],
        paging: response.paging || {}
      };
    } catch (error) {
      console.error('Get post comments error:', error);
      throw new Error(`Failed to get post comments: ${error.message}`);
    }
  }

  /**
   * Create a comment on a post
   */
  async createComment(userId, postId, message) {
    try {
      // Check rate limits
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'facebook', 'comment');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await FacebookAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Facebook');
      }

      const pageAccessToken = account.getPageAccessToken();

      // Create comment record
      const comment = new Comment({
        userId,
        platform: 'facebook',
        platformCommentId: 'pending', // Will be updated after creation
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
        // Create comment on Facebook
        const response = await this.apiClient.post(`${postId}/comments`, {
          message,
          access_token: pageAccessToken
        });

        // Update comment with platform ID
        comment.platformCommentId = response.id;
        await comment.save();

        // Record API usage
        await rateLimitService.recordApiCall(userId, 'facebook', 'comment');

        // Log audit event
        await auditService.logContentEvent('comment_created', {
          userId,
          email: account.userId
        }, {
          commentId: comment._id,
          platformCommentId: response.id,
          platform: 'facebook',
          postId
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
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'facebook', 'comment');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await FacebookAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Facebook');
      }

      const pageAccessToken = account.getPageAccessToken();

      // Create reply record
      const reply = new Comment({
        userId,
        platform: 'facebook',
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
        // Create reply on Facebook
        const response = await this.apiClient.post(`${commentId}/comments`, {
          message,
          access_token: pageAccessToken
        });

        // Update reply with platform ID
        reply.platformCommentId = response.id;
        await reply.save();

        // Record API usage
        await rateLimitService.recordApiCall(userId, 'facebook', 'comment');

        // Log audit event
        await auditService.logContentEvent('comment_created', {
          userId,
          email: account.userId
        }, {
          commentId: reply._id,
          platformCommentId: response.id,
          platform: 'facebook',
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
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'facebook', 'api_call');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await FacebookAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Facebook');
      }

      const pageAccessToken = account.getPageAccessToken();

      // Delete comment from Facebook
      await this.apiClient.delete(commentId, {
        access_token: pageAccessToken
      });

      // Update local comment record
      const comment = await Comment.findOne({ userId, platformCommentId: commentId, platform: 'facebook' });
      if (comment) {
        await comment.delete('manual_deletion', 'admin');
      }

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'facebook', 'api_call');

      // Log audit event
      await auditService.logContentEvent('comment_deleted', {
        userId,
        email: account.userId
      }, {
        commentId: comment?._id,
        platformCommentId: commentId,
        platform: 'facebook'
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
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'facebook', 'api_call');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await FacebookAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Facebook');
      }

      const pageAccessToken = account.getPageAccessToken();

      // Hide comment on Facebook
      await this.apiClient.post(commentId, {
        is_hidden: true,
        access_token: pageAccessToken
      });

      // Update local comment record
      const comment = await Comment.findOne({ userId, platformCommentId: commentId, platform: 'facebook' });
      if (comment) {
        await comment.hide(reason, 'admin');
      }

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'facebook', 'api_call');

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
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'facebook', 'api_call');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await FacebookAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Facebook');
      }

      const pageAccessToken = account.getPageAccessToken();

      // Show comment on Facebook
      await this.apiClient.post(commentId, {
        is_hidden: false,
        access_token: pageAccessToken
      });

      // Update local comment record
      const comment = await Comment.findOne({ userId, platformCommentId: commentId, platform: 'facebook' });
      if (comment) {
        await comment.show('admin');
      }

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'facebook', 'api_call');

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
      const rateLimitCheck = await rateLimitService.canMakeApiCall(userId, 'facebook', 'api_call');
      if (!rateLimitCheck.allowed) {
        throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
      }

      const account = await FacebookAccount.findActiveByUserId(userId);
      if (!account) {
        throw new Error('User not authenticated with Facebook');
      }

      const pageAccessToken = account.getPageAccessToken();

      const response = await this.apiClient.get(commentId, {
        fields: 'id,message,created_time,like_count,comment_count,from',
        access_token: pageAccessToken
      });

      // Record API usage
      await rateLimitService.recordApiCall(userId, 'facebook', 'api_call');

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

export const enhancedFacebookCommentsService = new EnhancedFacebookCommentsService();
export default enhancedFacebookCommentsService;
