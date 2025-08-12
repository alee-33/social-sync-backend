import axios from 'axios';
import { platforms } from '../../../config/platforms.js';
import { connectDB } from '../../../config/database.js';
import { FacebookUser } from '../models/FacebookUser.js';

export class FacebookCommentsService {
  constructor() {
    this.baseUrl = platforms.facebook.baseUrl;
    this.apiVersion = platforms.facebook.apiVersion;
    this.graphApiUrl = `${this.baseUrl}/${this.apiVersion}`;
  }

  // Get comments for a post
  async getPostComments(userId, postId, fields = 'id,message,created_time,from,like_count') {
    try {
      await connectDB();
      
      const user = await FacebookUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Facebook');
      }

      // Check if post belongs to user
      if (!user.postIds.includes(postId)) {
        throw new Error('Post not found for this user');
      }

      // Fetch comments from Facebook Graph API
      const url = `${this.graphApiUrl}/${postId}/comments`;
      const params = {
        fields,
        access_token: user.pageAccessToken
      };

      const { data } = await axios.get(url, { params });
      return data.data;
    } catch (error) {
      console.error('Get post comments error:', error.response?.data || error.message);
      throw new Error('Failed to fetch post comments');
    }
  }

  // Post a comment on a post
  async createComment(userId, postId, message) {
    try {
      await connectDB();
      
      const user = await FacebookUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Facebook');
      }

      // Check if post belongs to user
      if (!user.postIds.includes(postId)) {
        throw new Error('Post not found for this user');
      }

      // Post comment on Facebook
      const url = `${this.graphApiUrl}/${postId}/comments`;
      const params = {
        message,
        access_token: user.pageAccessToken
      };

      const { data } = await axios.post(url, null, { params });
      return data;
    } catch (error) {
      console.error('Create comment error:', error.response?.data || error.message);
      throw new Error('Failed to create comment');
    }
  }

  // Reply to a comment
  async replyToComment(userId, commentId, message) {
    try {
      await connectDB();
      
      const user = await FacebookUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Facebook');
      }

      // Reply to comment on Facebook
      const url = `${this.graphApiUrl}/${commentId}/comments`;
      const params = {
        message,
        access_token: user.pageAccessToken
      };

      const { data } = await axios.post(url, null, { params });
      return data;
    } catch (error) {
      console.error('Reply to comment error:', error.response?.data || error.message);
      throw new Error('Failed to reply to comment');
    }
  }

  // Delete a comment
  async deleteComment(userId, commentId) {
    try {
      await connectDB();
      
      const user = await FacebookUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Facebook');
      }

      // Delete comment from Facebook
      const url = `${this.graphApiUrl}/${commentId}`;
      const params = { access_token: user.pageAccessToken };

      await axios.delete(url, { params });
      return { success: true, message: 'Comment deleted successfully' };
    } catch (error) {
      console.error('Delete comment error:', error.response?.data || error.message);
      throw new Error('Failed to delete comment');
    }
  }

  // Like a comment
  async likeComment(userId, commentId) {
    try {
      await connectDB();
      
      const user = await FacebookUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Facebook');
      }

      // Like comment on Facebook
      const url = `${this.graphApiUrl}/${commentId}/likes`;
      const params = { access_token: user.pageAccessToken };

      const { data } = await axios.post(url, null, { params });
      return data;
    } catch (error) {
      console.error('Like comment error:', error.response?.data || error.message);
      throw new Error('Failed to like comment');
    }
  }

  // Unlike a comment
  async unlikeComment(userId, commentId) {
    try {
      await connectDB();
      
      const user = await FacebookUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Facebook');
      }

      // Unlike comment on Facebook
      const url = `${this.graphApiUrl}/${commentId}/likes`;
      const params = { access_token: user.pageAccessToken };

      await axios.delete(url, { params });
      return { success: true, message: 'Comment unliked successfully' };
    } catch (error) {
      console.error('Unlike comment error:', error.response?.data || error.message);
      throw new Error('Failed to unlike comment');
    }
  }

  // Get comment details
  async getComment(userId, commentId, fields = 'id,message,created_time,from,like_count') {
    try {
      await connectDB();
      
      const user = await FacebookUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Facebook');
      }

      // Fetch comment from Facebook Graph API
      const url = `${this.graphApiUrl}/${commentId}`;
      const params = {
        fields,
        access_token: user.pageAccessToken
      };

      const { data } = await axios.get(url, { params });
      return data;
    } catch (error) {
      console.error('Get comment error:', error.response?.data || error.message);
      throw new Error('Failed to fetch comment');
    }
  }
}

export const facebookCommentsService = new FacebookCommentsService();
export default facebookCommentsService;
