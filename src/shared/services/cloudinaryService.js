// ====================== CLOUDINARY SERVICE (BACKEND) ===========

import cloudinary from 'cloudinary';
import crypto from 'crypto';

const cloudinaryV2 = cloudinary.v2;

// ====================== CONFIGURATION ==========================

cloudinaryV2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'dstvvapjm',
  api_key: process.env.CLOUDINARY_API_KEY || '549269299476419',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'iNsclSeGiS7V0uVUe3Ahxh_9CrQ',
});

// ====================== TYPES ===================================

/**
 * Upload result interface
 * @typedef {Object} UploadResult
 * @property {boolean} success - Whether upload was successful
 * @property {string} [url] - The uploaded file URL
 * @property {string} [publicId] - The public ID for deletion
 * @property {string} [error] - Error message if failed
 * @property {Object} [metadata] - File metadata
 */

/**
 * Delete result interface
 * @typedef {Object} DeleteResult
 * @property {boolean} success - Whether deletion was successful
 * @property {string} [error] - Error message if failed
 */

// ====================== CLOUDINARY SERVICE CLASS ================

class CloudinaryService {
  constructor() {
    this.cloudName = process.env.CLOUDINARY_CLOUD_NAME || 'dstvvapjm';
    this.apiKey = process.env.CLOUDINARY_API_KEY || '549269299476419';
    this.apiSecret = process.env.CLOUDINARY_API_SECRET || 'iNsclSeGiS7V0uVUe3Ahxh_9CrQ';
  }

  // ====================== UPLOAD METHODS ========================

  /**
   * Upload file from buffer (for backend processing)
   * @param {Buffer} fileBuffer - File buffer
   * @param {Object} options - Upload options
   * @returns {Promise<UploadResult>}
   */
  async uploadFromBuffer(fileBuffer, options = {}) {
    try {
      const uploadOptions = {
        resource_type: 'auto',
        folder: 'social_media_temp',
        quality: 'auto',
        format: 'auto',
        ...options,
      };

      const result = await new Promise((resolve, reject) => {
        cloudinaryV2.uploader.upload_stream(
          uploadOptions,
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        ).end(fileBuffer);
      });

      return {
        success: true,
        url: result.secure_url,
        publicId: result.public_id,
        metadata: {
          width: result.width,
          height: result.height,
          format: result.format,
          size: result.bytes,
          duration: result.duration,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Upload failed',
      };
    }
  }

  /**
   * Upload file from URL
   * @param {string} url - File URL
   * @param {Object} options - Upload options
   * @returns {Promise<UploadResult>}
   */
  async uploadFromUrl(url, options = {}) {
    try {
      const uploadOptions = {
        resource_type: 'auto',
        folder: 'social_media_temp',
        quality: 'auto',
        format: 'auto',
        ...options,
      };

      const result = await cloudinaryV2.uploader.upload(url, uploadOptions);

      return {
        success: true,
        url: result.secure_url,
        publicId: result.public_id,
        metadata: {
          width: result.width,
          height: result.height,
          format: result.format,
          size: result.bytes,
          duration: result.duration,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Upload failed',
      };
    }
  }

  /**
   * Upload file from base64
   * @param {string} base64Data - Base64 encoded file
   * @param {Object} options - Upload options
   * @returns {Promise<UploadResult>}
   */
  async uploadFromBase64(base64Data, options = {}) {
    try {
      const uploadOptions = {
        resource_type: 'auto',
        folder: 'social_media_temp',
        quality: 'auto',
        format: 'auto',
        ...options,
      };

      const result = await cloudinaryV2.uploader.upload(
        `data:image/jpeg;base64,${base64Data}`,
        uploadOptions
      );

      return {
        success: true,
        url: result.secure_url,
        publicId: result.public_id,
        metadata: {
          width: result.width,
          height: result.height,
          format: result.format,
          size: result.bytes,
          duration: result.duration,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Upload failed',
      };
    }
  }

  // ====================== DELETE METHODS ========================

  /**
   * Delete file from Cloudinary
   * @param {string} publicId - Public ID of the file
   * @returns {Promise<DeleteResult>}
   */
  async deleteFile(publicId) {
    try {
      const result = await cloudinaryV2.uploader.destroy(publicId);
      
      if (result.result === 'ok') {
        return { success: true };
      } else {
        return { success: false, error: 'Delete failed' };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Delete failed',
      };
    }
  }

  /**
   * Delete multiple files
   * @param {string[]} publicIds - Array of public IDs
   * @returns {Promise<DeleteResult>}
   */
  async deleteMultipleFiles(publicIds) {
    try {
      const result = await cloudinaryV2.uploader.destroy(publicIds);
      
      if (result.result === 'ok') {
        return { success: true };
      } else {
        return { success: false, error: 'Bulk delete failed' };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Bulk delete failed',
      };
    }
  }

  // ====================== UTILITY METHODS ======================

  /**
   * Generate signature for frontend uploads
   * @param {string} publicId - Public ID
   * @param {number} timestamp - Timestamp
   * @returns {string} - Generated signature
   */
  generateSignature(publicId, timestamp) {
    const stringToSign = `public_id=${publicId}&timestamp=${timestamp}${this.apiSecret}`;
    return crypto.createHash('sha1').update(stringToSign).digest('hex');
  }

  /**
   * Get optimized URL for transformations
   * @param {string} publicId - Public ID
   * @param {Object} options - Transformation options
   * @returns {string} - Optimized URL
   */
  getOptimizedUrl(publicId, options = {}) {
    let url = `https://res.cloudinary.com/${this.cloudName}/image/upload/`;
    
    const transformations = [];
    if (options.width) transformations.push(`w_${options.width}`);
    if (options.height) transformations.push(`h_${options.height}`);
    if (options.quality) transformations.push(`q_${options.quality}`);
    if (options.format && options.format !== 'auto') transformations.push(`f_${options.format}`);
    
    if (transformations.length > 0) {
      url += transformations.join(',') + '/';
    }
    
    url += publicId;
    return url;
  }

  /**
   * Extract public ID from Cloudinary URL
   * @param {string} url - Cloudinary URL
   * @returns {string|null} - Public ID or null
   */
  extractPublicId(url) {
    try {
      const regex = new RegExp(`https://res\\.cloudinary\\.com/${this.cloudName}/image/upload/(?:[^/]+/)?(.+?)(?:\\.[^.]+)?$`);
      const match = url.match(regex);
      return match ? match[1] : null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Validate file before upload
   * @param {Object} file - File object
   * @returns {Object} - Validation result
   */
  validateFile(file) {
    const maxSize = 100 * 1024 * 1024; // 100MB
    const allowedTypes = [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/webm',
      'video/quicktime',
    ];

    if (file.size > maxSize) {
      return {
        valid: false,
        error: 'File size must be less than 100MB',
      };
    }

    if (!allowedTypes.includes(file.mimetype)) {
      return {
        valid: false,
        error: 'File type not supported. Please use JPEG, PNG, GIF, WebP, MP4, WebM, or MOV files.',
      };
    }

    return { valid: true };
  }

  /**
   * Get upload preset configuration for frontend
   * @returns {Object} - Upload preset config
   */
  getUploadPresetConfig() {
    return {
      cloudName: this.cloudName,
      apiKey: this.apiKey,
      uploadPreset: 'social_media_temp',
      folder: 'social_media_temp',
      quality: 'auto',
      format: 'auto',
    };
  }
}

// ====================== EXPORT ==================================

export const cloudinaryService = new CloudinaryService();
export default cloudinaryService;
