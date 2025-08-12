import axios from 'axios';
import { platforms } from '../../../config/platforms.js';
import { connectDB } from '../../../config/database.js';
import { FacebookUser } from '../models/FacebookUser.js';

export class FacebookPostsService {
  constructor() {
    this.baseUrl = platforms.facebook.baseUrl;
    this.apiVersion = platforms.facebook.apiVersion;
    this.graphApiUrl = `${this.baseUrl}/${this.apiVersion}`;
  }

  // Publish a post to Facebook Page
  async publishPost(pageId, pageAccessToken, message, imageUrl = null) {
    try {
      let url = `${this.graphApiUrl}/${pageId}/feed`;
      let params = { 
        message, 
        access_token: pageAccessToken 
      };

      // If image is provided, use photos endpoint
      if (imageUrl) {
        url = `${this.graphApiUrl}/${pageId}/photos`;
        params = { 
          url: imageUrl, 
          caption: message, 
          access_token: pageAccessToken 
        };
      }

      const { data } = await axios.post(url, null, { params });
      return data;
    } catch (error) {
      console.error('Publish post error:', error.response?.data || error.message);
      throw new Error('Failed to publish Facebook post');
    }
  }

  // Create and publish post for a user
  async createPost({ userId, message, imageUrl = null }) {
    try {
      await connectDB();
      
      // Get user authentication data
      const user = await FacebookUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Facebook');
      }

      // Publish the post
      const result = await this.publishPost(
        user.pageId,
        user.pageAccessToken,
        message,
        imageUrl
      );

      // Store post ID in user document
      if (result && result.id) {
        await user.addPostId(result.id);
      }

      return {
        success: true,
        postId: result.id,
        result
      };
    } catch (error) {
      console.error('Create post error:', error);
      throw error;
    }
  }

  // Get post by ID
  async getPost(userId, postId, fields = 'id,message,created_time,permalink_url') {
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

      // Fetch post from Facebook Graph API
      const url = `${this.graphApiUrl}/${postId}`;
      const params = {
        fields,
        access_token: user.pageAccessToken
      };

      const { data } = await axios.get(url, { params });
      return data;
    } catch (error) {
      console.error('Get post error:', error.response?.data || error.message);
      throw new Error('Failed to fetch post');
    }
  }

  // Get all posts for a user
  async getUserPosts(userId, limit = 10) {
    try {
      await connectDB();
      
      const user = await FacebookUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Facebook');
      }

      // Get posts from Facebook API
      const url = `${this.graphApiUrl}/${user.pageId}/posts`;
      const params = {
        limit,
        fields: 'id,message,created_time,permalink_url,likes.summary(true),comments.summary(true)',
        access_token: user.pageAccessToken
      };

      const { data } = await axios.get(url, { params });
      return data.data;
    } catch (error) {
      console.error('Get user posts error:', error.response?.data || error.message);
      throw new Error('Failed to fetch user posts');
    }
  }

  // Delete a post
  async deletePost(userId, postId) {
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

      // Delete post from Facebook
      const url = `${this.graphApiUrl}/${postId}`;
      const params = { access_token: user.pageAccessToken };

      await axios.delete(url, { params });

      // Remove post ID from user document
      user.postIds = user.postIds.filter(id => id !== postId);
      await user.save();

      return { success: true, message: 'Post deleted successfully' };
    } catch (error) {
      console.error('Delete post error:', error.response?.data || error.message);
      throw new Error('Failed to delete post');
    }
  }

  // Update a post
  async updatePost(userId, postId, message) {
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

      // Update post on Facebook
      const url = `${this.graphApiUrl}/${postId}`;
      const params = {
        message,
        access_token: user.pageAccessToken
      };

      const { data } = await axios.post(url, null, { params });
      return data;
    } catch (error) {
      console.error('Update post error:', error.response?.data || error.message);
      throw new Error('Failed to update post');
    }
  }
}

export const facebookPostsService = new FacebookPostsService();
export default facebookPostsService;
