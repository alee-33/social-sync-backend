import { instagramCommentsService } from '../services/enhancedCommentsService.js';

class InstagramCommentsController {
  /**
   * Get comments for a media object
   */
  async getMediaComments(req, res) {
    try {
      const { userId, mediaId } = req.params;
      const { limit, before, after, fields } = req.query;

      const comments = await instagramCommentsService.getMediaComments(userId, mediaId, {
        limit: limit ? parseInt(limit) : undefined,
        before,
        after,
        fields
      });

      res.json({
        success: true,
        data: comments
      });
    } catch (error) {
      console.error('Get media comments controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get specific comment details
   */
  async getComment(req, res) {
    try {
      const { userId, commentId } = req.params;
      const { fields } = req.query;

      const comment = await instagramCommentsService.getComment(userId, commentId, { fields });

      res.json({
        success: true,
        data: comment
      });
    } catch (error) {
      console.error('Get comment controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get replies to a specific comment
   */
  async getCommentReplies(req, res) {
    try {
      const { userId, commentId } = req.params;
      const { limit, before, after, fields } = req.query;

      const replies = await instagramCommentsService.getCommentReplies(userId, commentId, {
        limit: limit ? parseInt(limit) : undefined,
        before,
        after,
        fields
      });

      res.json({
        success: true,
        data: replies
      });
    } catch (error) {
      console.error('Get comment replies controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Reply to a comment
   */
  async replyToComment(req, res) {
    try {
      const { userId, commentId } = req.params;
      const { message } = req.body;

      if (!message || !message.trim()) {
        return res.status(400).json({
          success: false,
          error: 'Message text is required'
        });
      }

      const reply = await instagramCommentsService.replyToComment(userId, commentId, message.trim());

      res.json({
        success: true,
        data: reply
      });
    } catch (error) {
      console.error('Reply to comment controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Hide a comment
   */
  async hideComment(req, res) {
    try {
      const { userId, commentId } = req.params;

      const result = await instagramCommentsService.hideComment(userId, commentId, true);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Hide comment controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Unhide a comment
   */
  async unhideComment(req, res) {
    try {
      const { userId, commentId } = req.params;

      const result = await instagramCommentsService.hideComment(userId, commentId, false);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Unhide comment controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Delete a comment
   */
  async deleteComment(req, res) {
    try {
      const { userId, commentId } = req.params;

      const result = await instagramCommentsService.deleteComment(userId, commentId);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Delete comment controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Enable comments on media
   */
  async enableMediaComments(req, res) {
    try {
      const { userId, mediaId } = req.params;

      const result = await instagramCommentsService.toggleMediaComments(userId, mediaId, true);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Enable media comments controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Disable comments on media
   */
  async disableMediaComments(req, res) {
    try {
      const { userId, mediaId } = req.params;

      const result = await instagramCommentsService.toggleMediaComments(userId, mediaId, false);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Disable media comments controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Send private reply to commenter
   */
  async sendPrivateReply(req, res) {
    try {
      const { userId, commentId } = req.params;
      const { message } = req.body;

      if (!message || !message.trim()) {
        return res.status(400).json({
          success: false,
          error: 'Message text is required'
        });
      }

      const result = await instagramCommentsService.sendPrivateReply(userId, commentId, message.trim());

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Send private reply controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get comment analytics for media
   */
  async getCommentAnalytics(req, res) {
    try {
      const { userId, mediaId } = req.params;

      const analytics = await instagramCommentsService.getCommentAnalytics(userId, mediaId);

      res.json({
        success: true,
        data: analytics
      });
    } catch (error) {
      console.error('Get comment analytics controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Bulk moderate comments
   */
  async bulkModerateComments(req, res) {
    try {
      const { userId } = req.params;
      const { operations } = req.body;

      if (!operations || !Array.isArray(operations) || operations.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Operations array is required'
        });
      }

      // Validate operations
      for (const operation of operations) {
        if (!operation.comment_id || !operation.action) {
          return res.status(400).json({
            success: false,
            error: 'Each operation must have comment_id and action'
          });
        }

        if (['reply', 'private_reply'].includes(operation.action) && !operation.message) {
          return res.status(400).json({
            success: false,
            error: `Message is required for action: ${operation.action}`
          });
        }
      }

      const result = await instagramCommentsService.bulkModerateComments(userId, operations);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Bulk moderate comments controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Search comments by text
   */
  async searchComments(req, res) {
    try {
      const { userId, mediaId } = req.params;
      const { query, case_sensitive } = req.query;

      if (!query || !query.trim()) {
        return res.status(400).json({
          success: false,
          error: 'Search query is required'
        });
      }

      const results = await instagramCommentsService.searchComments(userId, mediaId, query.trim(), {
        case_sensitive: case_sensitive === 'true'
      });

      res.json({
        success: true,
        data: results
      });
    } catch (error) {
      console.error('Search comments controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Handle webhook for comments
   */
  async handleCommentWebhook(req, res) {
    try {
      const webhookData = req.body;

      // Verify webhook (if verification is implemented)
      // const isValid = await webhookService.verifyWebhook(req);
      // if (!isValid) {
      //   return res.status(400).json({ error: 'Invalid webhook signature' });
      // }

      const result = await instagramCommentsService.handleCommentWebhook(webhookData);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Handle comment webhook controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Toggle comment visibility (hide/unhide)
   */
  async toggleCommentVisibility(req, res) {
    try {
      const { userId, commentId } = req.params;
      const { hide } = req.body;

      if (typeof hide !== 'boolean') {
        return res.status(400).json({
          success: false,
          error: 'hide parameter must be a boolean'
        });
      }

      const result = await instagramCommentsService.hideComment(userId, commentId, hide);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Toggle comment visibility controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get comment moderation summary
   */
  async getModerationSummary(req, res) {
    try {
      const { userId, mediaId } = req.params;
      const { days = 7 } = req.query;

      // This would typically query your database for moderation actions
      // For now, we'll get current comment state
      const comments = await instagramCommentsService.getMediaComments(userId, mediaId, { limit: 1000 });
      
      const summary = {
        media_id: mediaId,
        period_days: parseInt(days),
        total_comments: comments.comments.length,
        visible_comments: comments.comments.filter(c => !c.hidden).length,
        hidden_comments: comments.comments.filter(c => c.hidden).length,
        total_replies: comments.comments.reduce((sum, c) => sum + (c.replies?.data?.length || 0), 0),
        moderation_actions: {
          hidden: comments.comments.filter(c => c.hidden).length,
          deleted: 0, // Would need to track this in database
          replied: 0  // Would need to track this in database
        }
      };

      res.json({
        success: true,
        data: summary
      });
    } catch (error) {
      console.error('Get moderation summary controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

export const instagramCommentsController = new InstagramCommentsController();
export default instagramCommentsController;
