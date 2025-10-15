import { instagramApiClient } from '../../../shared/utils/apiClient.js';
import { rateLimitService } from '../../../shared/services/rateLimitService.js';
import { auditService } from '../../../shared/services/auditService.js';
import { InstagramAccount } from '../../../shared/models/InstagramAccount.js';
import { Comment } from '../../../shared/models/Comment.js';

class InstagramCommentsService {
  constructor() {
    this.apiClient = instagramApiClient;
  }

  /**
   * Get comments on a media object
   */
  async getMediaComments(userId, mediaId, options = {}) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      const { 
        limit = 25, 
        before = null, 
        after = null,
        fields = 'id,text,timestamp,username,from,like_count,hidden,replies{id,text,timestamp,username,from}'
      } = options;

      const params = {
        access_token: accessToken,
        fields,
        limit
      };

      if (before) params.before = before;
      if (after) params.after = after;

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.get(
        `${hostUrl}/${this.apiVersion}/${mediaId}/comments`,
        { params }
      );

      return {
        media_id: mediaId,
        comments: response.data.data || [],
        paging: response.data.paging || {}
      };
    } catch (error) {
      console.error('Get media comments error:', error.response?.data || error.message);
      throw new Error('Failed to get media comments: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Get specific comment details
   */
  async getComment(userId, commentId, options = {}) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      const { 
        fields = 'id,text,timestamp,username,from,like_count,hidden,media,parent_id,replies{id,text,timestamp,username,from}'
      } = options;

      const params = {
        access_token: accessToken,
        fields
      };

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.get(
        `${hostUrl}/${this.apiVersion}/${commentId}`,
        { params }
      );

      return response.data;
    } catch (error) {
      console.error('Get comment error:', error.response?.data || error.message);
      throw new Error('Failed to get comment: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Get replies to a specific comment
   */
  async getCommentReplies(userId, commentId, options = {}) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      const { 
        limit = 25, 
        before = null, 
        after = null,
        fields = 'id,text,timestamp,username,from,like_count,hidden'
      } = options;

      const params = {
        access_token: accessToken,
        fields,
        limit
      };

      if (before) params.before = before;
      if (after) params.after = after;

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.get(
        `${hostUrl}/${this.apiVersion}/${commentId}/replies`,
        { params }
      );

      return {
        comment_id: commentId,
        replies: response.data.data || [],
        paging: response.data.paging || {}
      };
    } catch (error) {
      console.error('Get comment replies error:', error.response?.data || error.message);
      throw new Error('Failed to get comment replies: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Reply to a comment
   */
  async replyToComment(userId, commentId, messageText) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      const data = {
        message: messageText,
        access_token: accessToken
      };

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.post(
        `${hostUrl}/${this.apiVersion}/${commentId}/replies`,
        data,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        reply_id: response.data.id,
        parent_comment_id: commentId,
        message: messageText,
        success: true
      };
    } catch (error) {
      console.error('Reply to comment error:', error.response?.data || error.message);
      throw new Error('Failed to reply to comment: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Hide or unhide a comment
   */
  async hideComment(userId, commentId, hide = true) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      const params = {
        hide: hide,
        access_token: accessToken
      };

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.post(
        `${hostUrl}/${this.apiVersion}/${commentId}`,
        null,
        { params }
      );

      return {
        comment_id: commentId,
        hidden: hide,
        success: response.data.success || true
      };
    } catch (error) {
      console.error('Hide comment error:', error.response?.data || error.message);
      throw new Error('Failed to hide comment: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Delete a comment
   */
  async deleteComment(userId, commentId) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      const params = {
        access_token: accessToken
      };

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.delete(
        `${hostUrl}/${this.apiVersion}/${commentId}`,
        { params }
      );

      return {
        comment_id: commentId,
        deleted: true,
        success: response.data.success || true
      };
    } catch (error) {
      console.error('Delete comment error:', error.response?.data || error.message);
      throw new Error('Failed to delete comment: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Disable or enable comments on a media object
   */
  async toggleMediaComments(userId, mediaId, enabled = true) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      const params = {
        comment_enabled: enabled,
        access_token: accessToken
      };

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.post(
        `${hostUrl}/${this.apiVersion}/${mediaId}`,
        null,
        { params }
      );

      return {
        media_id: mediaId,
        comments_enabled: enabled,
        success: response.data.success || true
      };
    } catch (error) {
      console.error('Toggle media comments error:', error.response?.data || error.message);
      throw new Error('Failed to toggle media comments: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Send private reply to commenter
   */
  async sendPrivateReply(userId, commentId, messageText) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;
      const accountId = user.instagramBusinessId || user.instagramUserId;

      const data = {
        recipient: {
          comment_id: commentId
        },
        message: {
          text: messageText
        },
        access_token: accessToken
      };

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.post(
        `${hostUrl}/${this.apiVersion}/${accountId}/messages`,
        data,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        recipient_id: response.data.recipient_id,
        message_id: response.data.message_id,
        comment_id: commentId,
        message: messageText,
        success: true
      };
    } catch (error) {
      console.error('Send private reply error:', error.response?.data || error.message);
      throw new Error('Failed to send private reply: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Get comment analytics for a media object
   */
  async getCommentAnalytics(userId, mediaId, options = {}) {
    try {
      const comments = await this.getMediaComments(userId, mediaId, { limit: 1000 });
      
      const analytics = {
        media_id: mediaId,
        total_comments: comments.comments.length,
        visible_comments: 0,
        hidden_comments: 0,
        total_replies: 0,
        avg_comments_per_hour: 0,
        most_active_commenter: null,
        comment_sentiment: {
          positive: 0,
          negative: 0,
          neutral: 0
        },
        comment_frequency: {},
        top_commenters: []
      };

      if (comments.comments.length > 0) {
        const commenterCounts = {};
        let totalReplies = 0;

        comments.comments.forEach(comment => {
          // Count visible/hidden
          if (comment.hidden) {
            analytics.hidden_comments++;
          } else {
            analytics.visible_comments++;
          }

          // Count replies
          if (comment.replies && comment.replies.data) {
            totalReplies += comment.replies.data.length;
          }

          // Track commenters
          const username = comment.username || comment.from?.username;
          if (username) {
            commenterCounts[username] = (commenterCounts[username] || 0) + 1;
          }

          // Track hourly frequency
          const hour = new Date(comment.timestamp).getHours();
          analytics.comment_frequency[hour] = (analytics.comment_frequency[hour] || 0) + 1;

          // Basic sentiment analysis (simplified)
          const text = comment.text ? comment.text.toLowerCase() : '';
          if (text.includes('love') || text.includes('great') || text.includes('amazing') || text.includes('good')) {
            analytics.comment_sentiment.positive++;
          } else if (text.includes('bad') || text.includes('hate') || text.includes('terrible') || text.includes('awful')) {
            analytics.comment_sentiment.negative++;
          } else {
            analytics.comment_sentiment.neutral++;
          }
        });

        analytics.total_replies = totalReplies;

        // Find most active commenter
        const sortedCommenters = Object.entries(commenterCounts).sort((a, b) => b[1] - a[1]);
        if (sortedCommenters.length > 0) {
          analytics.most_active_commenter = {
            username: sortedCommenters[0][0],
            comment_count: sortedCommenters[0][1]
          };
        }

        // Top 5 commenters
        analytics.top_commenters = sortedCommenters.slice(0, 5).map(([username, count]) => ({
          username,
          comment_count: count
        }));

        // Calculate average comments per hour
        const timeSpan = comments.comments.length > 1 ? 
          (new Date(comments.comments[0].timestamp) - new Date(comments.comments[comments.comments.length - 1].timestamp)) / (1000 * 60 * 60) : 1;
        analytics.avg_comments_per_hour = Math.round((comments.comments.length / Math.max(timeSpan, 1)) * 100) / 100;
      }

      return analytics;
    } catch (error) {
      console.error('Get comment analytics error:', error);
      throw new Error('Failed to get comment analytics: ' + error.message);
    }
  }

  /**
   * Moderate comments in bulk
   */
  async bulkModerateComments(userId, operations) {
    try {
      const results = [];
      const errors = [];

      for (const operation of operations) {
        try {
          let result;

          switch (operation.action) {
            case 'hide':
              result = await this.hideComment(userId, operation.comment_id, true);
              break;
            case 'unhide':
              result = await this.hideComment(userId, operation.comment_id, false);
              break;
            case 'delete':
              result = await this.deleteComment(userId, operation.comment_id);
              break;
            case 'reply':
              result = await this.replyToComment(userId, operation.comment_id, operation.message);
              break;
            case 'private_reply':
              result = await this.sendPrivateReply(userId, operation.comment_id, operation.message);
              break;
            default:
              throw new Error(`Unsupported action: ${operation.action}`);
          }

          results.push({
            comment_id: operation.comment_id,
            action: operation.action,
            success: true,
            result
          });
        } catch (error) {
          errors.push({
            comment_id: operation.comment_id,
            action: operation.action,
            error: error.message
          });
        }

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      return {
        total_operations: operations.length,
        successful: results.length,
        failed: errors.length,
        results,
        errors
      };
    } catch (error) {
      console.error('Bulk moderate comments error:', error);
      throw new Error('Failed to bulk moderate comments: ' + error.message);
    }
  }

  /**
   * Search comments by text content
   */
  async searchComments(userId, mediaId, searchQuery, options = {}) {
    try {
      const { case_sensitive = false } = options;
      
      // Get all comments for the media
      const commentsData = await this.getMediaComments(userId, mediaId, { limit: 1000 });
      
      const query = case_sensitive ? searchQuery : searchQuery.toLowerCase();
      
      const matchingComments = commentsData.comments.filter(comment => {
        const text = case_sensitive ? comment.text : (comment.text || '').toLowerCase();
        return text.includes(query);
      });

      return {
        media_id: mediaId,
        search_query: searchQuery,
        total_matches: matchingComments.length,
        total_comments_searched: commentsData.comments.length,
        matching_comments: matchingComments
      };
    } catch (error) {
      console.error('Search comments error:', error);
      throw new Error('Failed to search comments: ' + error.message);
    }
  }

  /**
   * Handle incoming comment webhook
   */
  async handleCommentWebhook(webhookData) {
    try {
      const { object, entry } = webhookData;

      if (object !== 'instagram') {
        return { processed: false, reason: 'Not an Instagram webhook' };
      }

      const results = [];

      for (const entryItem of entry) {
        const { id: accountId, changes } = entryItem;

        if (!changes) continue;

        for (const change of changes) {
          if (change.field === 'comments' || change.field === 'live_comments') {
            const commentData = change.value;

            const processedComment = {
              account_id: accountId,
              comment_id: commentData.comment_id || commentData.id,
              parent_id: commentData.parent_id,
              text: commentData.text,
              from: commentData.from,
              media: commentData.media,
              timestamp: new Date(),
              is_live_comment: change.field === 'live_comments'
            };

            // Here you would typically:
            // 1. Store the comment in your database
            // 2. Check for moderation rules
            // 3. Send notifications
            // 4. Trigger automated responses

            results.push({
              processed: true,
              comment_data: processedComment
            });
          }
        }
      }

      return {
        processed: true,
        comments_processed: results.length,
        results
      };
    } catch (error) {
      console.error('Handle comment webhook error:', error);
      throw new Error('Failed to handle comment webhook: ' + error.message);
    }
  }
}

export const instagramCommentsService = new InstagramCommentsService();
export default instagramCommentsService;
