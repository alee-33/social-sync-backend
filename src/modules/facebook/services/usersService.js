import axios from 'axios';
import { platforms } from '../../../config/platforms.js';
import { connectDB } from '../../../config/database.js';
import { FacebookUser } from '../models/FacebookUser.js';

export class FacebookUsersService {
  constructor() {
    this.baseUrl = platforms.facebook.baseUrl;
    this.apiVersion = platforms.facebook.apiVersion;
    this.graphApiUrl = `${this.baseUrl}/${this.apiVersion}`;
  }

  // Get Facebook user details
  async getUserDetails(accessToken, fields = 'id,name,email') {
    try {
      const url = `${this.graphApiUrl}/me`;
      const params = {
        fields,
        access_token: accessToken
      };

      const { data } = await axios.get(url, { params });
      return data;
    } catch (error) {
      console.error('Get user details error:', error.response?.data || error.message);
      throw new Error('Failed to fetch user details');
    }
  }

  // Get page details using Page Access Token
  async getPageDetails(accessToken, fields = 'id,name,global_brand_page_name,talking_about_count') {
    try {
      const url = `${this.graphApiUrl}/me`;
      const params = {
        fields,
        access_token: accessToken
      };

      const { data } = await axios.get(url, { params });
      return data;
    } catch (error) {
      console.error('Get page details error:', error.response?.data || error.message);
      throw new Error('Failed to fetch page details');
    }
  }

  // Get stored user data from database
  async getStoredUser(userId) {
    try {
      await connectDB();
      
      const user = await FacebookUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not found');
      }

      return {
        userId: user.userId,
        pageId: user.pageId,
        pageName: user.pageName,
        postCount: user.postIds.length,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      };
    } catch (error) {
      console.error('Get stored user error:', error);
      throw error;
    }
  }

  // Update user profile
  async updateUser(userId, updateData) {
    try {
      await connectDB();
      
      const allowedUpdates = ['pageName', 'isActive'];
      const filteredData = {};
      
      Object.keys(updateData).forEach(key => {
        if (allowedUpdates.includes(key)) {
          filteredData[key] = updateData[key];
        }
      });

      const user = await FacebookUser.findOneAndUpdate(
        { userId },
        { ...filteredData, updatedAt: new Date() },
        { new: true }
      );

      if (!user) {
        throw new Error('User not found');
      }

      return user;
    } catch (error) {
      console.error('Update user error:', error);
      throw new Error('Failed to update user');
    }
  }

  // Deactivate user account
  async deactivateUser(userId) {
    try {
      await connectDB();
      
      const user = await FacebookUser.findOneAndUpdate(
        { userId },
        { isActive: false, updatedAt: new Date() },
        { new: true }
      );

      if (!user) {
        throw new Error('User not found');
      }

      return { success: true, message: 'User deactivated successfully' };
    } catch (error) {
      console.error('Deactivate user error:', error);
      throw new Error('Failed to deactivate user');
    }
  }

  // Get user statistics
  async getUserStats(userId) {
    try {
      await connectDB();
      
      const user = await FacebookUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Get page insights if available
      let pageInsights = null;
      try {
        const url = `${this.graphApiUrl}/${user.pageId}/insights`;
        const params = {
          metric: 'page_fans,page_impressions',
          access_token: user.pageAccessToken
        };

        const { data } = await axios.get(url, { params });
        pageInsights = data.data;
      } catch (error) {
        console.log('Page insights not available:', error.message);
      }

      return {
        userId: user.userId,
        pageId: user.pageId,
        pageName: user.pageName,
        totalPosts: user.postIds.length,
        accountAge: Math.floor((new Date() - user.createdAt) / (1000 * 60 * 60 * 24)), // days
        lastActive: user.updatedAt,
        insights: pageInsights
      };
    } catch (error) {
      console.error('Get user stats error:', error);
      throw new Error('Failed to fetch user statistics');
    }
  }

  // Delete user account and data
  async deleteUser(userId) {
    try {
      await connectDB();
      
      const user = await FacebookUser.findOneAndDelete({ userId });
      if (!user) {
        throw new Error('User not found');
      }

      return { success: true, message: 'User account deleted successfully' };
    } catch (error) {
      console.error('Delete user error:', error);
      throw new Error('Failed to delete user account');
    }
  }
}

export const facebookUsersService = new FacebookUsersService();
export default facebookUsersService;
