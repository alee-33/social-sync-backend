import { facebookPostsService } from '../services/postsService.js';
import { facebookAgent } from '../agents/facebookAgent.js';
import { successResponse, errorResponse } from '../../../shared/utils/response.js';

export class FacebookPostsController {
  // Create a new post
  async createPost(req, res) {
    try {
      const { userId } = req.params;
      const { topic, imageUrl, tone, audience } = req.body;

      if (!topic) {
        return errorResponse(res, 'Topic is required', 400);
      }

      // Generate post content using AI agent
      const { message } = await facebookAgent.generatePost({
        topic,
        imageUrl,
        tone,
        audience
      });

      // Create and publish the post
      const result = await facebookPostsService.createPost({
        userId,
        message,
        imageUrl
      });

      return successResponse(res, result, 'Post created successfully', 201);
    } catch (error) {
      console.error('Create post error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Create post with custom message
  async createCustomPost(req, res) {
    try {
      const { userId } = req.params;
      const { message, imageUrl } = req.body;

      if (!message) {
        return errorResponse(res, 'Message is required', 400);
      }

      // Create and publish the post
      const result = await facebookPostsService.createPost({
        userId,
        message,
        imageUrl
      });

      return successResponse(res, result, 'Custom post created successfully', 201);
    } catch (error) {
      console.error('Create custom post error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get a specific post
  async getPost(req, res) {
    try {
      const { userId, postId } = req.params;
      const { fields } = req.query;

      const post = await facebookPostsService.getPost(userId, postId, fields);

      return successResponse(res, post, 'Post retrieved successfully');
    } catch (error) {
      console.error('Get post error:', error);
      return errorResponse(res, error.message, 404, error);
    }
  }

  // Get all posts for a user
  async getUserPosts(req, res) {
    try {
      const { userId } = req.params;
      const { limit = 10 } = req.query;

      const posts = await facebookPostsService.getUserPosts(userId, parseInt(limit));

      return successResponse(res, {
        posts,
        count: posts.length
      }, 'User posts retrieved successfully');
    } catch (error) {
      console.error('Get user posts error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Update a post
  async updatePost(req, res) {
    try {
      const { userId, postId } = req.params;
      const { message } = req.body;

      if (!message) {
        return errorResponse(res, 'Message is required', 400);
      }

      const result = await facebookPostsService.updatePost(userId, postId, message);

      return successResponse(res, result, 'Post updated successfully');
    } catch (error) {
      console.error('Update post error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Delete a post
  async deletePost(req, res) {
    try {
      const { userId, postId } = req.params;

      const result = await facebookPostsService.deletePost(userId, postId);

      return successResponse(res, result, 'Post deleted successfully');
    } catch (error) {
      console.error('Delete post error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Generate post content without publishing
  async generatePostContent(req, res) {
    try {
      const { topic, imageUrl, tone, audience } = req.body;

      if (!topic) {
        return errorResponse(res, 'Topic is required', 400);
      }

      const result = await facebookAgent.generatePost({
        topic,
        imageUrl,
        tone,
        audience
      });

      return successResponse(res, result, 'Post content generated successfully');
    } catch (error) {
      console.error('Generate post content error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Schedule a post (placeholder for future implementation)
  async schedulePost(req, res) {
    try {
      // This would integrate with a job scheduler like Bull or Agenda
      return errorResponse(res, 'Post scheduling not yet implemented', 501);
    } catch (error) {
      console.error('Schedule post error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }
}

export const facebookPostsController = new FacebookPostsController();
export default facebookPostsController;
