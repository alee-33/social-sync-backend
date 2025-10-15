import axios from 'axios';
import { User, InstagramAccount } from '../../../shared/models/index.js';
import { instagramConfig } from '../../../config/instagram.js';
import {platforms} from '../../../config/platforms.js';
import { connectDB } from '../../../config/database.js';
import { encryptionService } from '../../../shared/services/encryptionService.js';
class InstagramAuthService {
  constructor() {
    this.baseUrl = 'https://graph.instagram.com';
    this.facebookBaseUrl = 'https://graph.facebook.com';
    this.apiVersion = 'v23.0';
    this.businessLoginUrl = `https://www.facebook.com/v23.0/dialog/oauth`;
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
  generateAuthUrl(userId = null) {
    // Use userId in state if provided, otherwise use a random state for security
    const state = userId ? `userId=${userId}` : `state=${Date.now()}`;
    const params = new URLSearchParams({
      client_id: instagramConfig.appId,
      redirect_uri: instagramConfig.redirectUri,
      response_type: 'code',
      state: state
    });
    if (process.env.FACEBOOK_LOGIN_CONFIG_ID) {
      params.append('config_id', process.env.FACEBOOK_LOGIN_CONFIG_ID);
      params.append('override_default_response_type', 'true');
    } else {
      const scope = platforms.instagram.scopes.join(',');
      params.append('scope', scope);
    }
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
          fields: 'id,name,access_token,category,instagram_business_account'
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
      const { instagramAccounts } = await this.getUserAuth(userId);
      const instagramAccount = instagramAccounts[0]; // Use first account
      
      // Decrypt the page access token
      const pageAccessToken = encryptionService.decrypt(instagramAccount.tokenInfo.pageAccessToken);
      
      const response = await axios.get(`${this.baseUrl}/${this.apiVersion}/${instagramAccount.instagramBusinessId}`, {
        params: {
          fields: 'id,username,name,biography,website,followers_count,follows_count,media_count,profile_picture_url',
          access_token: pageAccessToken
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
      await connectDB();

      // Create or update main user
      let mainUser = await User.findOne({ userId: authData.userId });
      if (!mainUser) {
        mainUser = new User({
          userId: authData.userId,
          email: `${authData.userId}@instagram.com`, // Temporary email
          profile: {
            firstName: authData.name?.split(' ')[0] || 'Instagram',
            lastName: authData.name?.split(' ').slice(1).join(' ') || 'User'
          },
          roles: ['solo_brand_owner'],
          status: 'active',
          authMethod: 'oauth_facebook',
          preferences: {
            language: 'en',
            timezone: 'UTC',
            notifications: {
              email: true,
              push: true
            }
          },
          security: {
            apiKey: this.generateApiKey()
          }
        });
        await mainUser.save();
      }

      // Encrypt tokens
      const encryptedTokens = encryptionService.encrypt(authData.longLivedToken);
      const encryptedPageToken = encryptionService.encrypt(authData.pageAccessToken);

      // Create or update Instagram account
      const instagramAccount = await InstagramAccount.findOneAndUpdate(
        { userId: authData.userId, instagramBusinessId: authData.instagramBusinessId },
        {
          userId: authData.userId,
          instagramBusinessId: authData.instagramBusinessId,
          facebookPageId: authData.pageId,
          username: authData.username || 'instagram_user',
          authType: authData.authType || 'facebook_login',
          tokens: {
            longLivedToken: {
              encrypted: encryptedTokens.encryptedData,
              key: encryptedTokens.key || 'default-key',
              iv: encryptedTokens.iv,
              tag: encryptedTokens.tag || 'default-tag',
              algorithm: encryptedTokens.algorithm
            },
            pageAccessToken: {
              encrypted: encryptedPageToken.encryptedData,
              key: encryptedPageToken.key || 'default-key',
              iv: encryptedPageToken.iv,
              tag: encryptedPageToken.tag || 'default-tag',
              algorithm: encryptedPageToken.algorithm
            },
            instagramUserAccessToken: {
              encrypted: encryptedTokens.encryptedData,
              key: encryptedTokens.key || 'default-key',
              iv: encryptedTokens.iv,
              tag: encryptedTokens.tag || 'default-tag',
              algorithm: encryptedTokens.algorithm
            }
          },
          status: 'active'
        },
        { upsert: true, new: true }
      );

      return { mainUser, instagramAccount };
    } catch (error) {
      console.error('Store auth error:', error);
      throw new Error('Failed to store authentication data: ' + error.message);
    }
  }

  generateApiKey() {
    return 'rev_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }

  /**
   * Get user authentication data
   */
  async getUserAuth(userId) {
    try {
      await connectDB();
      
      // Get main user
      const mainUser = await User.findOne({ userId, status: 'active' });
      if (!mainUser) {
        throw new Error('User not found or not active');
      }

      // Get Instagram accounts for this user
      const instagramAccounts = await InstagramAccount.find({ 
        userId, 
        status: 'active',
        isDeleted: false 
      });

      if (!instagramAccounts.length) {
        throw new Error('No Instagram accounts found for user');
      }

      return {
        mainUser,
        instagramAccounts
      };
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
    console.log('--- handleCallback START ---');
    console.log('Received code:', code, 'state:', state);
    try {
      // Exchange code for tokens
      const shortLivedToken = await this.getShortLivedToken(code);
      console.log('Short-lived token:', shortLivedToken);
      const longLivedToken = await this.getLongLivedToken(shortLivedToken);
      console.log('Long-lived token:', longLivedToken);

      // Get Facebook user ID from the token
      const userResponse = await axios.get(`${this.facebookBaseUrl}/v23.0/me`, {
        params: {
          access_token: longLivedToken,
          fields: 'id,name,email'
        } 
      });

      console.log('Facebook userResponse:', userResponse.data);

      const userId = userResponse.data.id; // Real Facebook user ID
      const fbName = userResponse.data.name || null;
      console.log('Facebook userResponse:', userResponse.data);
      console.log('Facebook userId:', userId);

      // Get user's pages
      const pages = await this.getUserPages(longLivedToken);
      console.log('Fetched pages:', pages);
      if (!pages.length) {
        throw new Error('No Facebook Pages found. Make sure your Instagram is linked to a Facebook Page.');
      }

      // Find first page with an Instagram business account
      let instagramBusinessId = null;
      let pageId = null;
      let pageAccessToken = null;

      for (const page of pages) {
        console.log('Checking page:', page);
        const igId = await this.getInstagramBusinessId(page.id, page.access_token);
        console.log('Instagram Business ID for page', page.id, ':', igId);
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

      console.log('Selected Instagram Business ID:', instagramBusinessId);
      console.log('Selected pageId:', pageId);
      console.log('Selected pageAccessToken:', pageAccessToken);

      // Store Facebook user ID as userId, and Instagram Business Account ID separately
      const authData = {
        userId: userId ? userId.toString() : null, // Facebook user ID
        facebookUserId: userId ? userId.toString() : null,
        name: fbName,
        longLivedToken,
        pageAccessToken,
        instagramBusinessId: instagramBusinessId ? instagramBusinessId.toString() : null,
        pageId: pageId ? pageId.toString() : null,
        username: null, // Will be fetched later
        authType: 'facebook_login'
      };

      console.log('Prepared authData for storage:', authData);

      if (!authData.userId) {
        throw new Error('Instagram Business Account ID not found. Cannot store user.');
      }

      const user = await this.storeUserAuth(authData);
      console.log('User after storeUserAuth:', user);

      // Now try to get Instagram account info to fetch username
      let username = null;
      try {
        const accountInfo = await this.getInstagramAccountInfo(instagramBusinessId);
        console.log('Fetched Instagram accountInfo:', accountInfo);
        username = accountInfo.username;
        // Update user with username
        if (username) {
          await connectDB();
          await InstagramUser.findOneAndUpdate(
            { userId: instagramBusinessId },
            { username, updatedAt: new Date() }
          );
          user.username = username;
          console.log('Updated user with username:', username);
        }
      } catch (error) {
        console.log('Could not fetch username:', error.message);
      }

      console.log('--- handleCallback END ---');
      return {
        userId: user.userId, // This is now the Instagram Business Account ID
        instagramBusinessId: user.instagramBusinessId,
        pageId: user.pageId,
        username: user.username,
        authType: user.authType,
        facebookUserId: user.facebookUserId
      };
    } catch (error) {
      console.error('OAuth callback error (outer catch):', error);
      console.error('OAuth callback error:', error);
      throw new Error('Failed to handle callback: ' + error.message);
    }
  }
}

export const instagramAuthService = new InstagramAuthService();
export default instagramAuthService;
