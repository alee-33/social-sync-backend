// ====================== SECURE MEDIA UPLOAD HOOK ===============

import { useState, useCallback } from 'react';
import secureMediaUploadService, { 
  SecureUploadResult, 
  SecureDeleteResult,
  UploadProgress, 
  SecureUploadOptions,
  PostData
} from '../services/secureMediaUpload.service';

// ====================== TYPES ===================================

export interface SecureMediaUploadState {
  uploading: boolean;
  posting: boolean;
  deleting: boolean;
  progress: UploadProgress | null;
  uploadResult: SecureUploadResult | null;
  postResults: { [platform: string]: any } | null;
  deleteResult: SecureDeleteResult | null;
  error: string | null;
  preview: string | null;
}

export interface SecureMediaUploadReturn {
  // State
  uploading: boolean;
  posting: boolean;
  deleting: boolean;
  progress: UploadProgress | null;
  uploadResult: SecureUploadResult | null;
  postResults: { [platform: string]: any } | null;
  deleteResult: SecureDeleteResult | null;
  error: string | null;
  preview: string | null;
  
  // Actions
  uploadAndPost: (file: File, postData: PostData, userId: string, options?: SecureUploadOptions) => Promise<void>;
  uploadFile: (file: File, options?: SecureUploadOptions) => Promise<SecureUploadResult>;
  postToSocialMedia: (postData: PostData, userId: string, mediaUrl: string) => Promise<{ [platform: string]: any }>;
  deleteFromCloudinary: (publicId: string) => Promise<SecureDeleteResult>;
  validateFile: (file: File) => { valid: boolean; error?: string };
  getFilePreview: (file: File) => Promise<string>;
  reset: () => void;
  clearError: () => void;
}

// ====================== HOOK ====================================

export const useSecureMediaUpload = (): SecureMediaUploadReturn => {
  const [state, setState] = useState<SecureMediaUploadState>({
    uploading: false,
    posting: false,
    deleting: false,
    progress: null,
    uploadResult: null,
    postResults: null,
    deleteResult: null,
    error: null,
    preview: null,
  });

  // ====================== UPLOAD AND POST WORKFLOW ==============

  const uploadAndPost = useCallback(async (
    file: File, 
    postData: PostData, 
    userId: string, 
    options: SecureUploadOptions = {}
  ): Promise<void> => {
    // Reset state
    setState({
      uploading: false,
      posting: false,
      deleting: false,
      progress: null,
      uploadResult: null,
      postResults: null,
      deleteResult: null,
      error: null,
      preview: null,
    });

    try {
      // Step 1: Validate file
      const validation = secureMediaUploadService.validateFile(file);
      if (!validation.valid) {
        setState(prev => ({ ...prev, error: validation.error || 'Invalid file' }));
        return;
      }

      // Step 2: Get file preview
      const preview = await secureMediaUploadService.getFilePreview(file);
      setState(prev => ({ ...prev, preview }));

      // Step 3: Upload to Cloudinary via backend
      setState(prev => ({ ...prev, uploading: true }));
      
      const uploadResult = await secureMediaUploadService.uploadFile(file, {
        ...options,
        onProgress: (progress) => {
          setState(prev => ({ ...prev, progress }));
        },
      });

      if (!uploadResult.success || !uploadResult.url || !uploadResult.publicId) {
        setState(prev => ({
          ...prev,
          uploading: false,
          error: uploadResult.error || 'Upload failed',
        }));
        return;
      }

      setState(prev => ({ 
        ...prev, 
        uploading: false, 
        uploadResult,
        progress: null,
      }));

      // Step 4: Post to social media platforms
      setState(prev => ({ ...prev, posting: true }));

      const postResults = await postToSocialMedia(postData, userId, uploadResult.url);
      
      setState(prev => ({ 
        ...prev, 
        posting: false, 
        postResults,
      }));

      // Step 5: Delete from Cloudinary after successful posts
      setState(prev => ({ ...prev, deleting: true }));

      const deleteResult = await secureMediaUploadService.deleteFile(uploadResult.publicId);
      
      setState(prev => ({ 
        ...prev, 
        deleting: false, 
        deleteResult,
      }));

      // Check if any posts failed
      const failedPosts = Object.entries(postResults).filter(([_, result]) => 
        result.status === 'rejected'
      );

      if (failedPosts.length > 0) {
        setState(prev => ({ 
          ...prev, 
          error: `Some posts failed: ${failedPosts.map(([platform]) => platform).join(', ')}`,
        }));
      }

    } catch (error: any) {
      setState(prev => ({
        ...prev,
        uploading: false,
        posting: false,
        deleting: false,
        error: error.message || 'Upload and post failed',
      }));
    }
  }, []);

  // ====================== INDIVIDUAL METHODS ====================

  const uploadFile = useCallback(async (
    file: File, 
    options: SecureUploadOptions = {}
  ): Promise<SecureUploadResult> => {
    setState(prev => ({ ...prev, uploading: true, error: null }));

    try {
      const result = await secureMediaUploadService.uploadFile(file, {
        ...options,
        onProgress: (progress) => {
          setState(prev => ({ ...prev, progress }));
        },
      });

      setState(prev => ({ 
        ...prev, 
        uploading: false, 
        uploadResult: result,
        error: result.success ? null : result.error || 'Upload failed',
      }));

      return result;
    } catch (error: any) {
      const errorResult: SecureUploadResult = {
        success: false,
        error: error.message || 'Upload failed',
      };
      
      setState(prev => ({
        ...prev,
        uploading: false,
        uploadResult: errorResult,
        error: errorResult.error,
      }));

      return errorResult;
    }
  }, []);

  const postToSocialMedia = useCallback(async (
    postData: PostData, 
    userId: string, 
    mediaUrl: string
  ): Promise<{ [platform: string]: any }> => {
    // TODO: Implement social media posting logic
    // This would integrate with your existing Facebook/Instagram services
    // For now, return mock results
    const results = await Promise.allSettled(
      postData.platforms.map(async (platform) => {
        if (platform === 'facebook') {
          // Facebook post logic
          return { platform: 'facebook', status: 'success', id: 'fb_123' };
        } else if (platform === 'instagram') {
          // Instagram post logic
          return { platform: 'instagram', status: 'success', id: 'ig_123' };
        }
      })
    );

    // Convert results to object with platform names
    const postResults: { [platform: string]: any } = {};
    postData.platforms.forEach((platform, index) => {
      postResults[platform] = results[index];
    });

    return postResults;
  }, []);

  const deleteFromCloudinary = useCallback(async (
    publicId: string
  ): Promise<SecureDeleteResult> => {
    setState(prev => ({ ...prev, deleting: true, error: null }));

    try {
      const result = await secureMediaUploadService.deleteFile(publicId);
      
      setState(prev => ({ 
        ...prev, 
        deleting: false, 
        deleteResult: result,
        error: result.success ? null : result.error || 'Delete failed',
      }));

      return result;
    } catch (error: any) {
      const errorResult: SecureDeleteResult = {
        success: false,
        error: error.message || 'Delete failed',
      };
      
      setState(prev => ({
        ...prev,
        deleting: false,
        deleteResult: errorResult,
        error: errorResult.error,
      }));

      return errorResult;
    }
  }, []);

  const validateFile = useCallback((file: File) => {
    return secureMediaUploadService.validateFile(file);
  }, []);

  const getFilePreview = useCallback(async (file: File) => {
    return secureMediaUploadService.getFilePreview(file);
  }, []);

  const reset = useCallback(() => {
    setState({
      uploading: false,
      posting: false,
      deleting: false,
      progress: null,
      uploadResult: null,
      postResults: null,
      deleteResult: null,
      error: null,
      preview: null,
    });
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    // State
    uploading: state.uploading,
    posting: state.posting,
    deleting: state.deleting,
    progress: state.progress,
    uploadResult: state.uploadResult,
    postResults: state.postResults,
    deleteResult: state.deleteResult,
    error: state.error,
    preview: state.preview,
    
    // Actions
    uploadAndPost,
    uploadFile,
    postToSocialMedia,
    deleteFromCloudinary,
    validateFile,
    getFilePreview,
    reset,
    clearError,
  };
};
