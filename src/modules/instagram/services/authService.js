import axios from 'axios';
import { platforms, oauth } from '../../../config/platforms.js';
import { connectDB } from '../../../config/database.js';
import { InstagramUser } from '../models/InstagramUser.js';
   
export class InstagramAuthService {
  constructor() {
    this.baseUrl = platforms.instagram.baseUrl;
    this.apiVersion = platforms.instagram.apiVersion;
    this.graphApiUrl = `${this.baseUrl}/${this.apiVersion}`;
  } 
 
  // Step 1: Exchange code for short-lived access token
  async getShortLivedToken(code) {
    try {
      const url = `${this.graphApiUrl}/oauth/access_token`;
      const params = {
        client_id: oauth.clientId,
        client_secret: oauth.clientSecret,
        redirect_uri: oauth.redirectUri,
        code
      };
      
      const { data } = await axios.get(url, { params });
      return data.access_token;
    } catch (error) {
      console.error('Get short-lived token error:', error.response?.data || error.message);
      throw new Error('Failed to get short-lived token');
    }
  }

  // Step 2: Exchange for long-lived token
  async getLongLivedToken(shortLivedToken) {
    try {
      const url = `${this.graphApiUrl}/oauth/access_token`;
      const params = {
        grant_type: 'fb_exchange_token',
        client_id: oauth.clientId,
        client_secret: oauth.clientSecret,
        fb_exchange_token: shortLivedToken,
      };
      
      const { data } = await axios.get(url, { params });
      return data.access_token;
    } catch (error) {
      console.error('Get long-lived token error:', error.response?.data || error.message);
      throw new Error('Failed to get long-lived token');
    }
  }

  // Step 3: Get user's Facebook Pages
  async getUserPages(longLivedToken) {
    try {
      const url = `${this.graphApiUrl}/me/accounts`;
      const params = { access_token: longLivedToken };
      
      const { data } = await axios.get(url, { params });
      return data.data; // array of pages { id, name, access_token }
    } catch (error) {
      console.error('Get user pages error:', error.response?.data || error.message);
      throw new Error('Failed to get user pages');
    }
  }

  // Step 4: Get Instagram Business Account ID for a Page
  async getInstagramBusinessId(pageId, pageAccessToken) {
    try {
      const url = `${this.graphApiUrl}/${pageId}`;
      const params = {
        fields: 'instagram_business_account',
        access_token: pageAccessToken,
      };
      
      const { data } = await axios.get(url, { params });
      return data.instagram_business_account?.id;
    } catch (error) {
      console.error('Get Instagram business ID error:', error.response?.data || error.message);
      return null; // Return null if no IG business account linked
    }
  }

  // Step 5: Store user authentication data
  async storeUserAuth({ userId, longLivedToken, pageAccessToken, instagramBusinessId, pageId, username }) {
    try {
      await connectDB();
      
      const userData = {
        userId,
        longLivedToken,
        pageAccessToken,
        instagramBusinessId,
        pageId,
        username,
        updatedAt: new Date()
      };

      const user = await InstagramUser.findOneAndUpdate(
        { userId },
        userData,
        { upsert: true, new: true }
      );

      return user;
    } catch (error) {
      console.error('Store user auth error:', error);
      throw new Error('Failed to store user authentication');
    }
  }

  // Get stored user authentication
  async getUserAuth(userId) {
    try {
      await connectDB();
      const user = await InstagramUser.findActiveUser(userId);
      
      if (!user) {
        throw new Error('User not found or not authenticated');
      }

      return user;
    } catch (error) {
      console.error('Get user auth error:', error);
      throw error;
    }
  }

  // Generate OAuth URL
  generateAuthUrl(userId) {
    const state = userId ? `userId=${userId}` : '';
    const baseUrl = `https://www.facebook.com/${this.apiVersion}/dialog/oauth?` +
      `client_id=${oauth.clientId}&` +
      `redirect_uri=${encodeURIComponent(oauth.redirectUri)}&` +
      `response_type=code${state ? `&state=${encodeURIComponent(state)}` : ''}`;
    // Use only valid Instagram Graph API business scopes from platforms.js
    const scope = platforms.instagram.scopes.join(',');
    return baseUrl + `&scope=${scope}`;
  }

  // Get Instagram account info
  async getInstagramAccountInfo(userId) {
    try {
      await connectDB();
      const user = await InstagramUser.findActiveUser(userId);
      
      if (!user) {
        throw new Error('User not authenticated with Instagram');
      }

  const url = `https://graph.instagram.com/${this.apiVersion}/${user.instagramBusinessId}`;
      const params = {
        fields: 'id,username,account_type,media_count',
        access_token: user.longLivedToken
      };

      const { data } = await axios.get(url, { params });
      return data;
    } catch (error) {
      console.error('Get Instagram account info error:', error);
      throw new Error('Failed to get Instagram account info');
    }
  }

  // Refresh long-lived token
  async refreshLongLivedToken(userId) {
    try {
      await connectDB();
      const user = await InstagramUser.findActiveUser(userId);
      
      if (!user) {
        throw new Error('User not authenticated with Instagram');
      }

      const url = `${this.graphApiUrl}/oauth/access_token`;
      const params = {
        grant_type: 'fb_exchange_token',
        client_id: oauth.clientId,
        client_secret: oauth.clientSecret,
        fb_exchange_token: user.longLivedToken,
      };

      const { data } = await axios.get(url, { params });
      
      // Update the stored token
      user.longLivedToken = data.access_token;
      user.updatedAt = new Date();
      await user.save();

      return data.access_token;
    } catch (error) {
      console.error('Refresh token error:', error);
      throw new Error('Failed to refresh token');
    }
  }
}

export const instagramAuthService = new InstagramAuthService();
export default instagramAuthService;
