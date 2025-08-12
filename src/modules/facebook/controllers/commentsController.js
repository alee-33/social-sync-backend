import { facebookCommentsService } from '../services/commentsService.js';
import { facebookAgent } from '../agents/facebookAgent.js';
import { successResponse, errorResponse } from '../../../shared/utils/response.js';

export class FacebookCommentsController {
  // Get comments for a post
  async getPostComments(req, res) {
    try {
      const { userId, postId } = req.params;
      const { fields } = req.query;

      const comments = await facebookCommentsService.getPostComments(userId, postId, fields);

      return successResponse(res, {
        comments,
        count: comments.length
      }, 'Post comments retrieved successfully');
    } catch (error) {
      console.error('Get post comments error:', error);
      return errorResponse(res, error.message, 404, error);
    }
  }

  // Create a comment on a post
  async createComment(req, res) {
    try {
      const { userId, postId } = req.params;
      const { message } = req.body;

      if (!message) {
        return errorResponse(res, 'Message is required', 400);
      }

      const result = await facebookCommentsService.createComment(userId, postId, message);

      return successResponse(res, result, 'Comment created successfully', 201);
    } catch (error) {
      console.error('Create comment error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Generate and post an AI comment
  async generateComment(req, res) {
    try {
      const { userId, postId } = req.params;
      const { postContent, sentiment = 'positive' } = req.body;

      if (!postContent) {
        return errorResponse(res, 'Post content is required to generate a relevant comment', 400);
      }

      // Generate comment using AI agent
      const { comment } = await facebookAgent.generateComment({
        postContent,
        sentiment
      });

      // Post the generated comment
      const result = await facebookCommentsService.createComment(userId, postId, comment);

      return successResponse(res, {
        ...result,
        generatedComment: comment
      }, 'AI comment generated and posted successfully', 201);
    } catch (error) {
      console.error('Generate comment error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Reply to a comment
  async replyToComment(req, res) {
    try {
      const { userId, commentId } = req.params;
      const { message } = req.body;

      if (!message) {
        return errorResponse(res, 'Message is required', 400);
      }

      const result = await facebookCommentsService.replyToComment(userId, commentId, message);

      return successResponse(res, result, 'Reply posted successfully', 201);
    } catch (error) {
      console.error('Reply to comment error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Delete a comment
  async deleteComment(req, res) {
    try {
      const { userId, commentId } = req.params;

      const result = await facebookCommentsService.deleteComment(userId, commentId);

      return successResponse(res, result, 'Comment deleted successfully');
    } catch (error) {
      console.error('Delete comment error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Like a comment
  async likeComment(req, res) {
    try {
      const { userId, commentId } = req.params;

      const result = await facebookCommentsService.likeComment(userId, commentId);

      return successResponse(res, result, 'Comment liked successfully');
    } catch (error) {
      console.error('Like comment error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Unlike a comment
  async unlikeComment(req, res) {
    try {
      const { userId, commentId } = req.params;

      const result = await facebookCommentsService.unlikeComment(userId, commentId);

      return successResponse(res, result, 'Comment unliked successfully');
    } catch (error) {
      console.error('Unlike comment error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get specific comment details
  async getComment(req, res) {
    try {
      const { userId, commentId } = req.params;
      const { fields } = req.query;

      const comment = await facebookCommentsService.getComment(userId, commentId, fields);

      return successResponse(res, comment, 'Comment retrieved successfully');
    } catch (error) {
      console.error('Get comment error:', error);
      return errorResponse(res, error.message, 404, error);
    }
  }

  // Generate comment content without posting
  async generateCommentContent(req, res) {
    try {
      const { postContent, sentiment = 'positive' } = req.body;

      if (!postContent) {
        return errorResponse(res, 'Post content is required', 400);
      }

      const result = await facebookAgent.generateComment({
        postContent,
        sentiment
      });

      return successResponse(res, result, 'Comment content generated successfully');
    } catch (error) {
      console.error('Generate comment content error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }
}

export const facebookCommentsController = new FacebookCommentsController();
export default facebookCommentsController;
