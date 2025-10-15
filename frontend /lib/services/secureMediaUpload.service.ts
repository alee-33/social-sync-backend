// ====================== SECURE MEDIA UPLOAD SERVICE ============

import axios from 'axios';

// ====================== TYPES ===================================

export interface SecureUploadResult {
  success: boolean;
  url?: string;
  publicId?: string;
  error?: string;
  metadata?: {
    width?: number;
    height?: number;
    format?: string;
    size?: number;
    duration?: number;
  };
}

export interface SecureDeleteResult {
  success: boolean;
  error?: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface PostData {
  message?: string;
  platforms: ('facebook' | 'instagram')[];
  mediaType?: 'image' | 'video';
}

export interface SecureUploadOptions {
  onProgress?: (progress: UploadProgress) => void;
  quality?: 'auto' | 'best' | 'good' | 'eco';
  format?: 'auto' | 'jpg' | 'png' | 'webp' | 'mp4' | 'webm';
  maxWidth?: number;
  maxHeight?: number;
  compression?: number;
  folder?: string;
}

// ====================== SECURE MEDIA UPLOAD SERVICE =============

class SecureMediaUploadService {
  private baseURL: string;

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';
  }

  // ====================== UPLOAD METHODS ========================

  /**
   * Upload file to backend (secure)
   */
  async uploadFile(
    file: File, 
    options: SecureUploadOptions = {}
  ): Promise<SecureUploadResult> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Add upload options
      if (options.quality) {
        formData.append('options', JSON.stringify({ quality: options.quality }));
      }
      if (options.format && options.format !== 'auto') {
        formData.append('options', JSON.stringify({ format: options.format }));
      }
      if (options.maxWidth) {
        formData.append('options', JSON.stringify({ maxWidth: options.maxWidth }));
      }
      if (options.maxHeight) {
        formData.append('options', JSON.stringify({ maxHeight: options.maxHeight }));
      }
      if (options.compression) {
        formData.append('options', JSON.stringify({ quality: options.compression }));
      }
      if (options.folder) {
        formData.append('options', JSON.stringify({ folder: options.folder }));
      }

      const response = await axios.post(
        `${this.baseURL}/api/v1/media/upload`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${this.getAuthToken()}`,
          },
          onUploadProgress: (progressEvent) => {
            if (options.onProgress && progressEvent.total) {
              const progress: UploadProgress = {
                loaded: progressEvent.loaded,
                total: progressEvent.total,
                percentage: Math.round((progressEvent.loaded * 100) / progressEvent.total),
              };
              options.onProgress(progress);
            }
          },
        }
      );

      if (response.data.success) {
        return {
          success: true,
          url: response.data.data.url,
          publicId: response.data.data.publicId,
          metadata: response.data.data.metadata,
        };
      } else {
        return {
          success: false,
          error: response.data.error || 'Upload failed',
        };
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Upload failed',
      };
    }
  }

  /**
   * Upload from URL (secure)
   */
  async uploadFromUrl(
    url: string, 
    options: SecureUploadOptions = {}
  ): Promise<SecureUploadResult> {
    try {
      const response = await axios.post(
        `${this.baseURL}/api/v1/media/upload-url`,
        {
          url,
          options: {
            quality: options.quality || 'auto',
            format: options.format || 'auto',
            maxWidth: options.maxWidth,
            maxHeight: options.maxHeight,
            compression: options.compression,
            folder: options.folder || 'social_media_temp',
          },
        },
        {
          headers: {
            'Authorization': `Bearer ${this.getAuthToken()}`,
          },
        }
      );

      if (response.data.success) {
        return {
          success: true,
          url: response.data.data.url,
          publicId: response.data.data.publicId,
          metadata: response.data.data.metadata,
        };
      } else {
        return {
          success: false,
          error: response.data.error || 'Upload failed',
        };
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Upload failed',
      };
    }
  }

  // ====================== DELETE METHODS ========================

  /**
   * Delete file from Cloudinary (secure)
   */
  async deleteFile(publicId: string): Promise<SecureDeleteResult> {
    try {
      const response = await axios.delete(
        `${this.baseURL}/api/v1/media/delete/${publicId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.getAuthToken()}`,
          },
        }
      );

      if (response.data.success) {
        return { success: true };
      } else {
        return { success: false, error: response.data.error || 'Delete failed' };
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Delete failed',
      };
    }
  }

  /**
   * Delete multiple files (secure)
   */
  async deleteMultipleFiles(publicIds: string[]): Promise<SecureDeleteResult> {
    try {
      const response = await axios.post(
        `${this.baseURL}/api/v1/media/delete-multiple`,
        { publicIds },
        {
          headers: {
            'Authorization': `Bearer ${this.getAuthToken()}`,
          },
        }
      );

      if (response.data.success) {
        return { success: true };
      } else {
        return { success: false, error: response.data.error || 'Bulk delete failed' };
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Bulk delete failed',
      };
    }
  }

  // ====================== OPTIMIZED WORKFLOW ====================

  /**
   * Upload and post to social media (optimized workflow)
   */
  async uploadAndPost(
    file: File,
    postData: PostData,
    userId: string,
    options: SecureUploadOptions = {}
  ): Promise<{
    upload: SecureUploadResult;
    posts: { [platform: string]: any };
    deleteResult?: SecureDeleteResult;
  }> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('postData', JSON.stringify(postData));
      formData.append('platforms', JSON.stringify(postData.platforms));
      
      // Add upload options
      if (options.quality) {
        formData.append('options', JSON.stringify({ quality: options.quality }));
      }
      if (options.format && options.format !== 'auto') {
        formData.append('options', JSON.stringify({ format: options.format }));
      }

      const response = await axios.post(
        `${this.baseURL}/api/v1/media/upload-and-post`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${this.getAuthToken()}`,
          },
          onUploadProgress: (progressEvent) => {
            if (options.onProgress && progressEvent.total) {
              const progress: UploadProgress = {
                loaded: progressEvent.loaded,
                total: progressEvent.total,
                percentage: Math.round((progressEvent.loaded * 100) / progressEvent.total),
              };
              options.onProgress(progress);
            }
          },
        }
      );

      if (response.data.success) {
        return {
          upload: {
            success: true,
            url: response.data.data.upload.url,
            publicId: response.data.data.upload.publicId,
            metadata: response.data.data.upload.metadata,
          },
          posts: response.data.data.posts,
          deleteResult: response.data.data.deleteResult,
        };
      } else {
        return {
          upload: {
            success: false,
            error: response.data.error || 'Upload and post failed',
          },
          posts: {},
        };
      }
    } catch (error: any) {
      return {
        upload: {
          success: false,
          error: error.response?.data?.error || error.message || 'Upload and post failed',
        },
        posts: {},
      };
    }
  }

  // ====================== UTILITY METHODS ======================

  /**
   * Get upload configuration (without secrets)
   */
  async getUploadConfig(): Promise<{
    success: boolean;
    config?: any;
    error?: string;
  }> {
    try {
      const response = await axios.get(
        `${this.baseURL}/api/v1/media/upload-config`,
        {
          headers: {
            'Authorization': `Bearer ${this.getAuthToken()}`,
          },
        }
      );

      if (response.data.success) {
        return {
          success: true,
          config: response.data.data,
        };
      } else {
        return {
          success: false,
          error: response.data.error || 'Failed to get upload config',
        };
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to get upload config',
      };
    }
  }

  /**
   * Validate file before upload
   */
  validateFile(file: File): { valid: boolean; error?: string } {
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

    if (!allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: 'File type not supported. Please use JPEG, PNG, GIF, WebP, MP4, WebM, or MOV files.',
      };
    }

    return { valid: true };
  }

  /**
   * Get file preview
   */
  getFilePreview(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(file);
    });
  }

  /**
   * Get authentication token
   */
  private getAuthToken(): string {
    // Get token from localStorage, Redux store, or context
    if (typeof window !== 'undefined') {
      return localStorage.getItem('authToken') || '';
    }
    return '';
  }

  /**
   * Set authentication token
   */
  setAuthToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', token);
    }
  }
}

// ====================== EXPORT ==================================

export const secureMediaUploadService = new SecureMediaUploadService();
export default secureMediaUploadService;
