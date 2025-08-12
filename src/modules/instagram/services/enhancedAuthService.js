import axios from 'axios';
import { InstagramUser } from '../models/InstagramUser.js';
import { instagramConfig } from '../../../config/instagram.js';
import {platforms} from '../../../config/platforms.js';
class InstagramAuthService {
  constructor() {
    this.baseUrl = 'https://graph.instagram.com';
    this.facebookBaseUrl = 'https://graph.facebook.com';
  this.businessLoginUrl = 'https://api.instagram.com/oauth/authorize';
    this.apiVersion = 'v23.0';
  }

  /**
   * Generate Instagram Business Login authorization URL
   * Uses new Business Login for Instagram flow
   */
  generateBusinessAuthUrl(options = {}) {
    const {
      responseType = 'code',
      redirectUri = instagramConfig.redirectUri,
      state = null
    } = options;
    const scope = platforms.instagram.scopes.join(',');
    const params = new URLSearchParams({
      client_id: instagramConfig.appId,
      redirect_uri: redirectUri,
      response_type: responseType,
      scope: scope,
      ...(state && { state })
    });
    return `${this.businessLoginUrl}?${params.toString()}`;
  }

  /**
   * Traditional Facebook Login for Business authorization URL
   */
  generateAuthUrl(userId = 'demo-user') {
    // Use Instagram Business Login endpoint for business scopes
    const state = `userId=${userId}`;
    const scope = platforms.instagram.scopes.join(',');
    const params = new URLSearchParams({
      client_id: instagramConfig.appId,
      redirect_uri: instagramConfig.redirectUri,
      response_type: 'code',
      scope: scope,
      state: state
    });
    return `${this.businessLoginUrl}?${params.toString()}`;
  }

  /**
   * Exchange authorization code for Instagram User access token (Business Login)
   */
  async getInstagramUserAccessToken(code) {
    try {
      const response = await axios.post(`${this.baseUrl}/oauth/access_token`, {
        client_id: instagramConfig.appId,
        client_secret: instagramConfig.appSecret,
        grant_type: 'authorization_code',
        redirect_uri: instagramConfig.redirectUri,
        code: code
      });

      return response.data;
    } catch (error) {
      console.error('Instagram access token error:', error.response?.data || error.message);
      throw new Error('Failed to get Instagram access token: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Exchange authorization code for short-lived token (Facebook Login)
   */
  async getShortLivedToken(code) {
    try {
      const response = await axios.get(`${this.facebookBaseUrl}/v23.0/oauth/access_token`, {
        params: {
          client_id: instagramConfig.appId,
          client_secret: instagramConfig.appSecret,
          redirect_uri: instagramConfig.redirectUri,
          code: code
        }
      });

      return response.data.access_token;
    } catch (error) {
      console.error('Short-lived token error:', error.response?.data || error.message);
      throw new Error('Failed to get short-lived token: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Exchange short-lived token for long-lived token
   */
  async getLongLivedToken(shortLivedToken) {
    try {
      const response = await axios.get(`${this.facebookBaseUrl}/v23.0/oauth/access_token`, {
        params: {
          grant_type: 'fb_exchange_token',
          client_id: instagramConfig.appId,
          client_secret: instagramConfig.appSecret,
          fb_exchange_token: shortLivedToken
        }
      });

      return response.data.access_token;
    } catch (error) {
      console.error('Long-lived token error:', error.response?.data || error.message);
      throw new Error('Failed to get long-lived token: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Get user's Facebook Pages
   */
  async getUserPages(accessToken) {
    try {
      const response = await axios.get(`${this.facebookBaseUrl}/v23.0/me/accounts`, {
        params: {
          access_token: accessToken,
          fields: 'id,name,access_token,category'
        }
      });

      return response.data.data || [];
    } catch (error) {
      console.error('Get pages error:', error.response?.data || error.message);
      throw new Error('Failed to get user pages: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Get Instagram Business Account ID from Facebook Page
   */
  async getInstagramBusinessId(pageId, pageAccessToken) {
    try {
      const response = await axios.get(`${this.facebookBaseUrl}/v23.0/${pageId}`, {
        params: {
          fields: 'instagram_business_account',
          access_token: pageAccessToken
        }
      });

      return response.data.instagram_business_account?.id || null;
    } catch (error) {
      console.error('Get Instagram Business ID error:', error.response?.data || error.message);
      return null;
    }
  }

  /**
   * Get Instagram account information
   */
  async getInstagramAccountInfo(userId) {
    try {
      const user = await this.getUserAuth(userId);
      
      const response = await axios.get(`${this.baseUrl}/${this.apiVersion}/${user.instagramBusinessId}`, {
        params: {
          fields: 'id,username,name,biography,website,followers_count,follows_count,media_count,profile_picture_url',
          access_token: user.pageAccessToken
        }
      });

      return response.data;
    } catch (error) {
      console.error('Get account info error:', error.response?.data || error.message);
      throw new Error('Failed to get account info: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Refresh long-lived access token
   */
  async refreshLongLivedToken(userId) {
    try {
      const user = await this.getUserAuth(userId);
      
      const response = await axios.get(`${this.facebookBaseUrl}/v23.0/oauth/access_token`, {
        params: {
          grant_type: 'fb_exchange_token',
          client_id: instagramConfig.appId,
          client_secret: instagramConfig.appSecret,
          fb_exchange_token: user.longLivedToken
        }
      });

      const newToken = response.data.access_token;
      
      // Update stored token
      await InstagramUser.findOneAndUpdate(
        { userId },
        { 
          longLivedToken: newToken,
          updatedAt: new Date()
        }
      );

      return newToken;
    } catch (error) {
      console.error('Refresh token error:', error.response?.data || error.message);
      throw new Error('Failed to refresh token: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Store user authentication data
   */
  async storeUserAuth(authData) {
    try {
      const user = await InstagramUser.findOneAndUpdate(
        { userId: authData.userId },
        {
          ...authData,
          isActive: true,
          updatedAt: new Date()
        },
        { 
          upsert: true, 
          new: true,
          setDefaultsOnInsert: true
        }
      );

      return user;
    } catch (error) {
      console.error('Store auth error:', error);
      throw new Error('Failed to store authentication data: ' + error.message);
    }
  }

  /**
   * Get user authentication data
   */
  async getUserAuth(userId) {
    try {
      const user = await InstagramUser.findOne({ 
        userId, 
        isActive: true 
      });

      if (!user) {
        throw new Error('User not found or not authenticated');
      }

      return user;
    } catch (error) {
      console.error('Get user auth error:', error);
      throw new Error('Failed to get user authentication: ' + error.message);
    }
  }

  /**
   * Check if user has required permissions
   */
  async checkPermissions(userId, requiredPermissions = []) {
    try {
      const user = await this.getUserAuth(userId);
      
      const response = await axios.get(`${this.facebookBaseUrl}/v23.0/me/permissions`, {
        params: {
          access_token: user.longLivedToken
        }
      });

      const userPermissions = response.data.data
        .filter(perm => perm.status === 'granted')
        .map(perm => perm.permission);

      const missingPermissions = requiredPermissions.filter(
        perm => !userPermissions.includes(perm)
      );

      return {
        hasAllPermissions: missingPermissions.length === 0,
        userPermissions,
        missingPermissions
      };
    } catch (error) {
      console.error('Check permissions error:', error.response?.data || error.message);
      throw new Error('Failed to check permissions: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Get Instagram User profile (Business Login)
   */
  async getInstagramUserProfile(accessToken) {
    try {
      const response = await axios.get(`${this.baseUrl}/${this.apiVersion}/me`, {
        params: {
          fields: 'id,username',
          access_token: accessToken
        }
      });

      return response.data;
    } catch (error) {
      console.error('Get Instagram user profile error:', error.response?.data || error.message);
      throw new Error('Failed to get Instagram user profile: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Handle Business Login callback
   */
  async handleBusinessCallback(code, state = null) {
    try {
      // Get Instagram User access token
      const tokenData = await this.getInstagramUserAccessToken(code);
      const { access_token, user_id } = tokenData;

      // Get user profile information
      const profile = await this.getInstagramUserProfile(access_token);

      // Store authentication data
      const authData = {
        userId: user_id.toString(),
        instagramUserId: user_id,
        instagramUserAccessToken: access_token,
        username: profile.username,
        authType: 'business_login'
      };

      const user = await this.storeUserAuth(authData);

      return {
        userId: user.userId,
        instagramUserId: user.instagramUserId,
        username: user.username,
        authType: user.authType
      };
    } catch (error) {
      console.error('Business callback error:', error);
      throw new Error('Failed to handle business callback: ' + error.message);
    }
  }

  /**
   * Handle traditional Facebook Login callback
   */
  async handleCallback(code, state) {
    try {
      // Extract userId from state
      let userId = 'demo-user';
      if (state && state.startsWith('userId=')) {
        userId = state.replace('userId=', '');
      }

      // Exchange code for tokens
      const shortLivedToken = await this.getShortLivedToken(code);
      const longLivedToken = await this.getLongLivedToken(shortLivedToken);
      
      // Get user's pages
      const pages = await this.getUserPages(longLivedToken);
      if (!pages.length) {
        throw new Error('No Facebook Pages found. Make sure your Instagram is linked to a Facebook Page.');
      }

      // Find first page with an Instagram business account
      let instagramBusinessId = null;
      let pageId = null;
      let pageAccessToken = null;
      
      for (const page of pages) {
        const igId = await this.getInstagramBusinessId(page.id, page.access_token);
        if (igId) {
          instagramBusinessId = igId;
          pageId = page.id;
          pageAccessToken = page.access_token;
          break;
        }
      }

      if (!instagramBusinessId) {
        throw new Error('No Instagram Business Account linked to any Page. Please link your Instagram account to a Facebook Page.');
      }

      // Get Instagram account info for username
      let username = null;
      try {
        const accountInfo = await this.getInstagramAccountInfo(userId);
        username = accountInfo.username;
      } catch (error) {
        console.log('Could not fetch username:', error.message);
      }

      // Store authentication data
      const authData = {
        userId,
        longLivedToken,
        pageAccessToken,
        instagramBusinessId,
        pageId,
        username,
        authType: 'facebook_login'
      };

      const user = await this.storeUserAuth(authData);

      return {
        userId: user.userId,
        instagramBusinessId: user.instagramBusinessId,
        pageId: user.pageId,
        username: user.username,
        authType: user.authType
      };
    } catch (error) {
      console.error('OAuth callback error:', error);
      throw new Error('Failed to handle callback: ' + error.message);
    }
  }
}

export const instagramAuthService = new InstagramAuthService();
export default instagramAuthService;
