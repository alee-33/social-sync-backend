import { instagramApiClient, instagramUploadClient } from '../../../shared/utils/apiClient.js';
import { rateLimitService } from '../../../shared/services/rateLimitService.js';
import { auditService } from '../../../shared/services/auditService.js';
import { InstagramAccount } from '../../../shared/models/InstagramAccount.js';
import { Post } from '../../../shared/models/Post.js';
import { encryptionService } from '../../../shared/services/encryptionService.js';
import { connectDB } from '../../../config/database.js';
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import crypto from 'crypto';

class InstagramPostsService {
  constructor() {
    this.apiClient = instagramApiClient;
    this.uploadClient = instagramUploadClient;
  }

  /**
   * Decrypt token with correct algorithm (handles both aes-256-cbc and aes-256-gcm)
   */
  decryptToken(encryptedToken) {
    try {
      // Try new encryption service first (aes-256-cbc)
      return encryptionService.decrypt(encryptedToken);
    } catch (error) {
      try {
        // Fallback to old encryption method (aes-256-gcm)
        if (encryptedToken.algorithm === 'aes-256-gcm') {
          const masterKey = process.env.ENCRYPTION_MASTER_KEY || 'default-key-for-development-only';
          const key = Buffer.from(masterKey, 'hex');
          
          // For aes-256-gcm, the structure might be different
          // Let's try to decrypt assuming it's a simple encrypted string
          const decipher = crypto.createDecipher('aes-256-gcm', key);
          let decrypted = decipher.update(encryptedToken.encryptedData || encryptedToken, 'hex', 'utf8');
          decrypted += decipher.final('utf8');
          return decrypted;
        }
        throw error;
      } catch (fallbackError) {
        console.error('Token decryption failed:', fallbackError);
        throw new Error('Failed to decrypt token');
      }
    }
  }


  /**
   * Get all media objects for an Instagram Business Account (Meta official docs)
   */
  async getUserMedia(userId) {
    try {
      await connectDB();
      
      // Get Instagram account for this user
      const instagramAccount = await InstagramAccount.findOne({ 
        userId, 
        status: 'active',
        isDeleted: false 
      });

      if (!instagramAccount) {
        throw new Error('No Instagram account found for this user');
      }

      // Decrypt the page access token (check both tokenInfo and tokens locations)
      const pageAccessToken = instagramAccount.tokenInfo?.pageAccessToken || instagramAccount.tokens?.pageAccessToken;
      if (!pageAccessToken) {
        throw new Error('No page access token found for this Instagram account');
      }
      
      // Convert token format for encryption service (same as Facebook fix)
      const tokenData = pageAccessToken;
      const accessToken = encryptionService.decrypt({
        encryptedData: tokenData.encrypted,
        iv: tokenData.iv,
        algorithm: tokenData.algorithm
      });
      const igUserId = instagramAccount.instagramBusinessId;

      const url = `https://graph.facebook.com/v23.0/${igUserId}/media`;
      const response = await axios.get(url, {
        params: {
          access_token: accessToken
        }
      });
      return response.data;
    } catch (error) {
      console.error('Get user media error:', error.response?.data || error.message);
      throw new Error('Failed to fetch user media');
    }
  }

  /**
   * Create a media container for single image/video
   */
  async createMediaContainer(userId, mediaData) {
    try {
      await connectDB();
      
      // Get Instagram account for this user
      const instagramAccount = await InstagramAccount.findOne({ 
        userId, 
        status: 'active',
        isDeleted: false 
      });

      if (!instagramAccount) {
        throw new Error('No Instagram account found for this user');
      }

      // Decrypt the page access token (check both tokenInfo and tokens locations)
      const pageAccessToken = instagramAccount.tokenInfo?.pageAccessToken || instagramAccount.tokens?.pageAccessToken;
      if (!pageAccessToken) {
        throw new Error('No page access token found for this Instagram account');
      }
      
      // Convert token format for encryption service (same as Facebook fix)
      const tokenData = pageAccessToken;
      const accessToken = encryptionService.decrypt({
        encryptedData: tokenData.encrypted,
        iv: tokenData.iv,
        algorithm: tokenData.algorithm
      });
      const accountId = instagramAccount.instagramBusinessId;

      const {
        image_url,
        video_url,
        media_type = 'IMAGE',
        caption = '',
        location_id,
        user_tags = [],
        product_tags = [],
        alt_text = '',
        thumb_offset,
        audio_name,
        cover_url,
        collaborators = [],
        is_carousel_item = false,
        upload_type = 'standard'
      } = mediaData;

      // Prepare request data
      const data = {
        access_token: accessToken,
        media_type,
        caption,
        is_carousel_item
      };

      // Add media URL
      if (image_url) {
        data.image_url = image_url;
      } else if (video_url) {
        data.video_url = video_url;
      }

      // Add optional parameters
      if (location_id) data.location_id = location_id;
      if (alt_text && media_type === 'IMAGE') data.alt_text = alt_text;
      if (thumb_offset && (media_type === 'VIDEO' || media_type === 'REELS')) {
        data.thumb_offset = thumb_offset;
      }
      if (audio_name && media_type === 'REELS') data.audio_name = audio_name;
      if (cover_url && media_type === 'REELS') data.cover_url = cover_url;

      // Handle user tags (array of objects with username and x,y coordinates)
      if (user_tags.length > 0) {
        data.user_tags = JSON.stringify(user_tags);
      }

      // Handle collaborators (array of usernames)
      if (collaborators.length > 0 && media_type === 'REELS') {
        data.collaborators = collaborators.join(',');
      }

      // Handle resumable upload for large videos
      if (upload_type === 'resumable') {
        data.upload_type = 'resumable';
      }

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.post(
        `${hostUrl}/${this.apiVersion}/${accountId}/media`,
        data,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        container_id: response.data.id,
        uri: response.data.uri // For resumable uploads
      };
    } catch (error) {
      console.error('Create media container error:', error.response?.data || error.message);
      throw new Error('Failed to create media container: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Create a carousel container for multiple media items
   */
  async createCarouselContainer(userId, carouselData) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;
      const accountId = user.instagramBusinessId || user.instagramUserId;

      const {
        children, // Array of container IDs
        caption = '',
        location_id,
        collaborators = []
      } = carouselData;

      if (!children || children.length === 0 || children.length > 10) {
        throw new Error('Carousel must have between 1 and 10 media items');
      }

      const data = {
        access_token: accessToken,
        media_type: 'CAROUSEL',
        children: children.join(','),
        caption
      };

      if (location_id) data.location_id = location_id;
      if (collaborators.length > 0) data.collaborators = collaborators.join(',');

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.post(
        `${hostUrl}/${this.apiVersion}/${accountId}/media`,
        data,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        container_id: response.data.id
      };
    } catch (error) {
      console.error('Create carousel container error:', error.response?.data || error.message);
      throw new Error('Failed to create carousel container: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Upload video for resumable upload session
   */
  async uploadVideo(containerId, videoData, accessToken) {
    try {
      const { file_path, file_url, file_size } = videoData;

      const headers = {
        'Authorization': `OAuth ${accessToken}`
      };

      let requestData;

      if (file_path) {
        // Upload local file
        headers['offset'] = '0';
        headers['file_size'] = file_size.toString();
        requestData = fs.createReadStream(file_path);
      } else if (file_url) {
        // Upload from URL
        headers['file_url'] = file_url;
        requestData = '';
      } else {
        throw new Error('Either file_path or file_url must be provided');
      }

      const response = await axios.post(
        `${this.uploadUrl}/ig-api-upload/${this.apiVersion}/${containerId}`,
        requestData,
        { headers }
      );

      return response.data;
    } catch (error) {
      console.error('Upload video error:', error.response?.data || error.message);
      throw new Error('Failed to upload video: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Check container status
   */
  async checkContainerStatus(userId, containerId) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.get(
        `${hostUrl}/${this.apiVersion}/${containerId}`,
        {
          params: {
            fields: 'status_code',
            access_token: accessToken
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Check container status error:', error.response?.data || error.message);
      throw new Error('Failed to check container status: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Publish media container
   */
  async publishMedia(userId, containerId) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;
      const accountId = user.instagramBusinessId || user.instagramUserId;

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.post(
        `${hostUrl}/${this.apiVersion}/${accountId}/media_publish`,
        {
          creation_id: containerId,
          access_token: accessToken
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        media_id: response.data.id
      };
    } catch (error) {
      console.error('Publish media error:', error.response?.data || error.message);
      throw new Error('Failed to publish media: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Get publishing rate limit status
   */
  async getPublishingLimit(userId) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;
      const accountId = user.instagramBusinessId || user.instagramUserId;

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.get(
        `${hostUrl}/${this.apiVersion}/${accountId}/content_publishing_limit`,
        {
          params: {
            access_token: accessToken
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Get publishing limit error:', error.response?.data || error.message);
      throw new Error('Failed to get publishing limit: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Create and publish a single image post
   */
  async publishImagePost(userId, postData) {
    try {
      // Check rate limit first
      const rateLimit = await this.getPublishingLimit(userId);
      if (rateLimit.data && rateLimit.data.length > 0) {
        const currentUsage = rateLimit.data[0].current_usage || 0;
        if (currentUsage >= 100) {
          throw new Error('Publishing rate limit exceeded (100 posts per 24 hours)');
        }
      }

      // Create container
      const container = await this.createMediaContainer(userId, {
        ...postData,
        media_type: 'IMAGE'
      });

      // Wait a moment for processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Check container status
      let status = await this.checkContainerStatus(userId, container.container_id);
      let attempts = 0;
      const maxAttempts = 5;

      while (status.status_code === 'IN_PROGRESS' && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 60000)); // Wait 1 minute
        status = await this.checkContainerStatus(userId, container.container_id);
        attempts++;
      }

      if (status.status_code !== 'FINISHED') {
        throw new Error(`Container not ready for publishing. Status: ${status.status_code}`);
      }

      // Publish the media
      const publishResult = await this.publishMedia(userId, container.container_id);

      return {
        success: true,
        media_id: publishResult.media_id,
        container_id: container.container_id,
        status: 'published'
      };
    } catch (error) {
      console.error('Publish image post error:', error);
      throw new Error('Failed to publish image post: ' + error.message);
    }
  }

  /**
   * Create and publish a video post
   */
  async publishVideoPost(userId, postData) {
    try {
      const { upload_type = 'standard', ...videoData } = postData;

      // Create container
      const container = await this.createMediaContainer(userId, {
        ...videoData,
        media_type: 'REELS', // Use REELS as required by Meta API
        upload_type
      });

      // Handle resumable upload if specified
      if (upload_type === 'resumable' && (videoData.file_path || videoData.file_url)) {
        const user = await instagramAuthService.getUserAuth(userId);
        const accessToken = user.pageAccessToken || user.instagramUserAccessToken;
        
        await this.uploadVideo(container.container_id, {
          file_path: videoData.file_path,
          file_url: videoData.file_url,
          file_size: videoData.file_size
        }, accessToken);
      }

      // Wait for processing
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Check container status
      let status = await this.checkContainerStatus(userId, container.container_id);
      let attempts = 0;
      const maxAttempts = 10;

      while (status.status_code === 'IN_PROGRESS' && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 60000)); // Wait 1 minute
        status = await this.checkContainerStatus(userId, container.container_id);
        attempts++;
      }

      if (status.status_code !== 'FINISHED') {
        console.error('Instagram container status error:', JSON.stringify(status, null, 2));
        throw new Error(`Container not ready for publishing. Status: ${status.status_code}`);
      }

      // Publish the media
      const publishResult = await this.publishMedia(userId, container.container_id);

      return {
        success: true,
        media_id: publishResult.media_id,
        container_id: container.container_id,
        status: 'published'
      };
    } catch (error) {
      console.error('Publish video post error:', error);
      throw new Error('Failed to publish video post: ' + error.message);
    }
  }

  /**
   * Create and publish a Reels post
   */
  async publishReelsPost(userId, reelsData) {
    try {
      // Create container for Reels
      const container = await this.createMediaContainer(userId, {
        ...reelsData,
        media_type: 'REELS'
      });

      // Handle video upload if resumable
      if (reelsData.upload_type === 'resumable' && (reelsData.file_path || reelsData.file_url)) {
        const user = await instagramAuthService.getUserAuth(userId);
        const accessToken = user.pageAccessToken || user.instagramUserAccessToken;
        
        await this.uploadVideo(container.container_id, {
          file_path: reelsData.file_path,
          file_url: reelsData.file_url,
          file_size: reelsData.file_size
        }, accessToken);
      }

      // Wait for processing (Reels take longer)
      await new Promise(resolve => setTimeout(resolve, 10000));

      // Check container status
      let status = await this.checkContainerStatus(userId, container.container_id);
      let attempts = 0;
      const maxAttempts = 15;

      while (status.status_code === 'IN_PROGRESS' && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 60000)); // Wait 1 minute
        status = await this.checkContainerStatus(userId, container.container_id);
        attempts++;
      }

      if (status.status_code !== 'FINISHED') {
        throw new Error(`Reels container not ready for publishing. Status: ${status.status_code}`);
      }

      // Publish the Reels
      const publishResult = await this.publishMedia(userId, container.container_id);

      return {
        success: true,
        media_id: publishResult.media_id,
        container_id: container.container_id,
        status: 'published',
        type: 'reels'
      };
    } catch (error) {
      console.error('Publish Reels post error:', error);
      throw new Error('Failed to publish Reels post: ' + error.message);
    }
  }

  /**
   * Create and publish a carousel post
   */
  async publishCarouselPost(userId, carouselData) {
    try {
      const { media_items, ...carouselInfo } = carouselData;

      if (!media_items || media_items.length === 0 || media_items.length > 10) {
        throw new Error('Carousel must have between 1 and 10 media items');
      }

      // Create containers for each media item
      const containerIds = [];
      for (const mediaItem of media_items) {
        const container = await this.createMediaContainer(userId, {
          ...mediaItem,
          is_carousel_item: true
        });
        containerIds.push(container.container_id);
        
        // Small delay between container creations
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      // Wait for all containers to be processed
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Check all containers are ready
      for (const containerId of containerIds) {
        let status = await this.checkContainerStatus(userId, containerId);
        let attempts = 0;
        const maxAttempts = 5;

        while (status.status_code === 'IN_PROGRESS' && attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 30000)); // Wait 30 seconds
          status = await this.checkContainerStatus(userId, containerId);
          attempts++;
        }

        if (status.status_code !== 'FINISHED') {
          throw new Error(`Carousel item container ${containerId} not ready. Status: ${status.status_code}`);
        }
      }

      // Create carousel container
      const carouselContainer = await this.createCarouselContainer(userId, {
        ...carouselInfo,
        children: containerIds
      });

      // Wait for carousel processing
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Check carousel container status
      let carouselStatus = await this.checkContainerStatus(userId, carouselContainer.container_id);
      let attempts = 0;
      const maxAttempts = 5;

      while (carouselStatus.status_code === 'IN_PROGRESS' && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 60000)); // Wait 1 minute
        carouselStatus = await this.checkContainerStatus(userId, carouselContainer.container_id);
        attempts++;
      }

      if (carouselStatus.status_code !== 'FINISHED') {
        throw new Error(`Carousel container not ready for publishing. Status: ${carouselStatus.status_code}`);
      }

      // Publish the carousel
      const publishResult = await this.publishMedia(userId, carouselContainer.container_id);

      return {
        success: true,
        media_id: publishResult.media_id,
        container_id: carouselContainer.container_id,
        carousel_item_containers: containerIds,
        status: 'published',
        type: 'carousel'
      };
    } catch (error) {
      console.error('Publish carousel post error:', error);
      throw new Error('Failed to publish carousel post: ' + error.message);
    }
  }

  /**
   * Get media details
   */
  async getMediaDetails(userId, mediaId) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.get(
        `${hostUrl}/${this.apiVersion}/${mediaId}`,
        {
          params: {
            fields: 'id,media_type,media_url,permalink,timestamp,caption,like_count,comments_count,media_product_type',
            access_token: accessToken
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Get media details error:', error.response?.data || error.message);
      throw new Error('Failed to get media details: ' + (error.response?.data?.error?.message || error.message));
    }
  }
}

export const instagramPostsService = new InstagramPostsService();
export default instagramPostsService;
