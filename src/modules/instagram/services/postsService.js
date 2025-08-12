import axios from 'axios';
import https from 'https';
import { connectDB } from '../../../config/database.js';
import { InstagramUser } from '../models/InstagramUser.js';

export class InstagramPostsService {
  constructor() {
    this.baseUrl = 'https://graph.instagram.com';
    this.apiVersion = 'v23.0';
    this.graphApiUrl = `${this.baseUrl}/${this.apiVersion}`;
  }

  // Create media container (step 1 of posting)
  async createMediaContainer(userId, { image_url, video_url, caption, media_type = 'IMAGE', is_carousel_item, children, upload_type, alt_text }) {
    try {
      await connectDB();
      
      const user = await InstagramUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Instagram');
      }

      const url = `${this.graphApiUrl}/${user.instagramBusinessId}/media`;
      const body = {
        image_url,
        video_url,
        caption,
        media_type,
        is_carousel_item,
        children,
        upload_type,
        alt_text,
        access_token: user.longLivedToken
      };

      // Remove undefined values
      Object.keys(body).forEach(key => body[key] === undefined && delete body[key]);

      const { data } = await axios.post(url, body);
      return data;
    } catch (error) {
      console.error('Create media container error:', error.response?.data || error.message);
      throw new Error('Failed to create media container');
    }
  }

  // Publish media container (step 2 of posting)
  async publishMedia(userId, creationId) {
    try {
      await connectDB();
      
      const user = await InstagramUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Instagram');
      }

      const url = `${this.graphApiUrl}/${user.instagramBusinessId}/media_publish`;
      const body = {
        creation_id: creationId,
        access_token: user.longLivedToken
      };

      const { data } = await axios.post(url, body);

      // Store media ID in user document
      if (data && data.id) {
        await user.addMediaId(data.id);
      }

      return data;
    } catch (error) {
      console.error('Publish media error:', error.response?.data || error.message);
      throw new Error('Failed to publish media');
    }
  }

  // Complete photo posting process
  async publishPhoto({ userId, imageUrl, caption }) {
    try {
      // Step 1: Create media container
      const mediaContainer = await this.createMediaContainer(userId, {
        image_url: imageUrl,
        caption,
        media_type: 'IMAGE'
      });

      // Step 2: Publish media
      const result = await this.publishMedia(userId, mediaContainer.id);

      return {
        success: true,
        mediaId: result.id,
        containerId: mediaContainer.id,
        result
      };
    } catch (error) {
      console.error('Publish photo error:', error);
      throw error;
    }
  }

  // Complete video posting process
  async publishVideo({ userId, videoUrl, caption, thumbnail_url }) {
    try {
      // Step 1: Create media container
      const mediaContainer = await this.createMediaContainer(userId, {
        video_url: videoUrl,
        caption,
        media_type: 'VIDEO',
        thumbnail_url
      });

      // Step 2: Publish media
      const result = await this.publishMedia(userId, mediaContainer.id);

      return {
        success: true,
        mediaId: result.id,
        containerId: mediaContainer.id,
        result
      };
    } catch (error) {
      console.error('Publish video error:', error);
      throw error;
    }
  }

  // Create carousel post
  async publishCarousel({ userId, items, caption }) {
    try {
      // Step 1: Create media containers for each item
      const itemContainers = [];
      
      for (const item of items) {
        const container = await this.createMediaContainer(userId, {
          ...item,
          is_carousel_item: true
        });
        itemContainers.push(container.id);
      }

      // Step 2: Create carousel container
      const carouselContainer = await this.createMediaContainer(userId, {
        media_type: 'CAROUSEL',
        caption,
        children: itemContainers
      });

      // Step 3: Publish carousel
      const result = await this.publishMedia(userId, carouselContainer.id);

      return {
        success: true,
        mediaId: result.id,
        containerId: carouselContainer.id,
        itemContainers,
        result
      };
    } catch (error) {
      console.error('Publish carousel error:', error);
      throw error;
    }
  }

  // Get media details
  async getMedia(userId, mediaId, fields = 'id,caption,media_type,media_url,thumbnail_url,timestamp,permalink') {
    try {
      await connectDB();
      
      const user = await InstagramUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Instagram');
      }

      // Check if media belongs to user
      if (!user.mediaIds.includes(mediaId)) {
        throw new Error('Media not found for this user');
      }

      const url = `${this.graphApiUrl}/${mediaId}`;
      const params = {
        fields,
        access_token: user.longLivedToken
      };

      const { data } = await axios.get(url, { params });
      return data;
    } catch (error) {
      console.error('Get media error:', error.response?.data || error.message);
      throw new Error('Failed to fetch media');
    }
  }

  // Get user's media
  async getUserMedia(userId, limit = 10, fields = 'id,caption,media_type,media_url,thumbnail_url,timestamp,permalink') {
    try {
      await connectDB();
      
      const user = await InstagramUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Instagram');
      }

      const url = `${this.graphApiUrl}/${user.instagramBusinessId}/media`;
      const params = {
        fields,
        limit,
        access_token: user.longLivedToken
      };

      const { data } = await axios.get(url, { params });
      return data.data;
    } catch (error) {
      console.error('Get user media error:', error.response?.data || error.message);
      throw new Error('Failed to fetch user media');
    }
  }

  // Check container status
  async getContainerStatus(userId, containerId) {
    try {
      await connectDB();
      
      const user = await InstagramUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Instagram');
      }

      const url = `${this.graphApiUrl}/${containerId}`;
      const params = {
        fields: 'status_code,status',
        access_token: user.longLivedToken
      };

      const { data } = await axios.get(url, { params });
      return data;
    } catch (error) {
      console.error('Get container status error:', error.response?.data || error.message);
      throw new Error('Failed to check container status');
    }
  }

  // Proxy resumable upload to Meta servers
  async proxyResumableUpload(userId, containerId, req, res) {
    try {
      await connectDB();
      
      const user = await InstagramUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Instagram');
      }

      const ruploadUrl = `/ig-api-upload/v23.0/${containerId}`;
      const options = {
        hostname: 'rupload.facebook.com',
        path: ruploadUrl,
        method: 'POST',
        headers: {
          'Authorization': `OAuth ${user.longLivedToken}`,
          ...req.headers
        }
      };

      const proxyReq = https.request(options, proxyRes => {
        res.writeHead(proxyRes.statusCode, proxyRes.headers);
        proxyRes.pipe(res, { end: true });
      });

      req.pipe(proxyReq, { end: true });

      proxyReq.on('error', (e) => {
        throw new Error(`Proxy error: ${e.message}`);
      });
    } catch (error) {
      console.error('Proxy resumable upload error:', error);
      throw error;
    }
  }

  // Delete media (not supported by Instagram API, but we can remove from our records)
  async removeMediaFromRecords(userId, mediaId) {
    try {
      await connectDB();
      
      const user = await InstagramUser.findActiveUser(userId);
      if (!user) {
        throw new Error('User not authenticated with Instagram');
      }

      // Remove media ID from user document
      user.mediaIds = user.mediaIds.filter(id => id !== mediaId);
      await user.save();

      return { success: true, message: 'Media removed from records' };
    } catch (error) {
      console.error('Remove media from records error:', error);
      throw new Error('Failed to remove media from records');
    }
  }
}

export const instagramPostsService = new InstagramPostsService();
export default instagramPostsService;
