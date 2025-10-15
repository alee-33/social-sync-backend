// ====================== MEDIA UPLOAD ROUTES (BACKEND) ==========

import express from 'express';
import multer from 'multer';
import { cloudinaryService } from '../services/cloudinaryService.js';
import { authenticateToken } from '../middleware/auth.js';
import { rateLimiter } from '../middleware/rateLimiter.js';
import { auditMiddleware } from '../middleware/auditMiddleware.js';

const router = express.Router();

// ====================== MULTER CONFIGURATION ===================

const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req, file, cb) => {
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

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File type not supported'), false);
    }
  },
});

// ====================== ROUTES =================================

/**
 * @route   POST /api/v1/media/upload
 * @desc    Upload media file to Cloudinary (secure backend upload)
 * @access  Private
 * @body    { file: File, options?: Object }
 */
router.post('/upload', 
  authenticateToken,
  rateLimiter('media_upload', 10, 60), // 10 uploads per minute
  upload.single('file'),
  auditMiddleware(),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No file provided',
        });
      }

      // Validate file
      const validation = cloudinaryService.validateFile(req.file);
      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          error: validation.error,
        });
      }

      // Upload options from request body
      const uploadOptions = {
        folder: 'social_media_temp',
        quality: 'auto',
        format: 'auto',
        ...req.body.options,
      };

      // Upload to Cloudinary
      const result = await cloudinaryService.uploadFromBuffer(
        req.file.buffer,
        uploadOptions
      );

      if (!result.success) {
        return res.status(500).json({
          success: false,
          error: result.error,
        });
      }

      // Log successful upload
      req.auditLog = {
        action: 'MEDIA_UPLOAD_SUCCESS',
        details: {
          publicId: result.publicId,
          fileSize: req.file.size,
          fileType: req.file.mimetype,
        },
      };

      res.json({
        success: true,
        data: {
          url: result.url,
          publicId: result.publicId,
          metadata: result.metadata,
        },
      });

    } catch (error) {
      console.error('Media upload error:', error);
      res.status(500).json({
        success: false,
        error: 'Upload failed',
      });
    }
  }
);

/**
 * @route   POST /api/v1/media/upload-url
 * @desc    Upload media from URL to Cloudinary
 * @access  Private
 * @body    { url: string, options?: Object }
 */
router.post('/upload-url',
  authenticateToken,
  rateLimiter('media_upload', 10, 60),
  auditMiddleware(),
  async (req, res) => {
    try {
      const { url, options = {} } = req.body;

      if (!url) {
        return res.status(400).json({
          success: false,
          error: 'URL is required',
        });
      }

      // Upload from URL
      const result = await cloudinaryService.uploadFromUrl(url, {
        folder: 'social_media_temp',
        quality: 'auto',
        format: 'auto',
        ...options,
      });

      if (!result.success) {
        return res.status(500).json({
          success: false,
          error: result.error,
        });
      }

      // Log successful upload
      req.auditLog = {
        action: 'MEDIA_UPLOAD_URL_SUCCESS',
        details: {
          publicId: result.publicId,
          sourceUrl: url,
        },
      };

      res.json({
        success: true,
        data: {
          url: result.url,
          publicId: result.publicId,
          metadata: result.metadata,
        },
      });

    } catch (error) {
      console.error('Media upload from URL error:', error);
      res.status(500).json({
        success: false,
        error: 'Upload failed',
      });
    }
  }
);

/**
 * @route   DELETE /api/v1/media/delete/:publicId
 * @desc    Delete media from Cloudinary
 * @access  Private
 * @params  { publicId: string }
 */
router.delete('/delete/:publicId',
  authenticateToken,
  rateLimiter('media_delete', 20, 60), // 20 deletes per minute
  auditMiddleware(),
  async (req, res) => {
    try {
      const { publicId } = req.params;

      if (!publicId) {
        return res.status(400).json({
          success: false,
          error: 'Public ID is required',
        });
      }

      // Delete from Cloudinary
      const result = await cloudinaryService.deleteFile(publicId);

      if (!result.success) {
        return res.status(500).json({
          success: false,
          error: result.error,
        });
      }

      // Log successful deletion
      req.auditLog = {
        action: 'MEDIA_DELETE_SUCCESS',
        details: {
          publicId: publicId,
        },
      };

      res.json({
        success: true,
        message: 'Media deleted successfully',
      });

    } catch (error) {
      console.error('Media delete error:', error);
      res.status(500).json({
        success: false,
        error: 'Delete failed',
      });
    }
  }
);

/**
 * @route   POST /api/v1/media/delete-multiple
 * @desc    Delete multiple media files from Cloudinary
 * @access  Private
 * @body    { publicIds: string[] }
 */
router.post('/delete-multiple',
  authenticateToken,
  rateLimiter('media_delete', 5, 60), // 5 bulk deletes per minute
  auditMiddleware(),
  async (req, res) => {
    try {
      const { publicIds } = req.body;

      if (!publicIds || !Array.isArray(publicIds) || publicIds.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Public IDs array is required',
        });
      }

      if (publicIds.length > 50) {
        return res.status(400).json({
          success: false,
          error: 'Maximum 50 files can be deleted at once',
        });
      }

      // Delete multiple files
      const result = await cloudinaryService.deleteMultipleFiles(publicIds);

      if (!result.success) {
        return res.status(500).json({
          success: false,
          error: result.error,
        });
      }

      // Log successful deletion
      req.auditLog = {
        action: 'MEDIA_DELETE_MULTIPLE_SUCCESS',
        details: {
          count: publicIds.length,
          publicIds: publicIds,
        },
      };

      res.json({
        success: true,
        message: `${publicIds.length} media files deleted successfully`,
      });

    } catch (error) {
      console.error('Media delete multiple error:', error);
      res.status(500).json({
        success: false,
        error: 'Delete failed',
      });
    }
  }
);

/**
 * @route   GET /api/v1/media/upload-config
 * @desc    Get upload configuration for frontend (without secrets)
 * @access  Private
 */
router.get('/upload-config',
  authenticateToken,
  async (req, res) => {
    try {
      const config = cloudinaryService.getUploadPresetConfig();
      
      res.json({
        success: true,
        data: {
          cloudName: config.cloudName,
          uploadPreset: config.uploadPreset,
          folder: config.folder,
          quality: config.quality,
          format: config.format,
        },
      });

    } catch (error) {
      console.error('Get upload config error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get upload config',
      });
    }
  }
);

/**
 * @route   POST /api/v1/media/upload-and-post
 * @desc    Upload media and post to social media platforms (optimized workflow)
 * @access  Private
 * @body    { file: File, postData: Object, platforms: string[] }
 */
router.post('/upload-and-post',
  authenticateToken,
  rateLimiter('media_upload', 5, 60), // 5 uploads per minute
  upload.single('file'),
  auditMiddleware(),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No file provided',
        });
      }

      const { postData, platforms } = req.body;

      if (!postData || !platforms || !Array.isArray(platforms)) {
        return res.status(400).json({
          success: false,
          error: 'Post data and platforms are required',
        });
      }

      // Validate file
      const validation = cloudinaryService.validateFile(req.file);
      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          error: validation.error,
        });
      }

      // Upload to Cloudinary
      const uploadResult = await cloudinaryService.uploadFromBuffer(
        req.file.buffer,
        {
          folder: 'social_media_temp',
          quality: 'auto',
          format: 'auto',
        }
      );

      if (!uploadResult.success) {
        return res.status(500).json({
          success: false,
          error: uploadResult.error,
        });
      }

      // TODO: Implement social media posting logic here
      // This would integrate with your existing Facebook/Instagram services
      const postResults = {
        facebook: { status: 'pending', message: 'Facebook posting not implemented yet' },
        instagram: { status: 'pending', message: 'Instagram posting not implemented yet' },
      };

      // For now, return the upload result and post status
      res.json({
        success: true,
        data: {
          upload: {
            url: uploadResult.url,
            publicId: uploadResult.publicId,
            metadata: uploadResult.metadata,
          },
          posts: postResults,
          // Note: In production, you would delete the media after successful posts
          // deleteResult: await cloudinaryService.deleteFile(uploadResult.publicId)
        },
      });

    } catch (error) {
      console.error('Upload and post error:', error);
      res.status(500).json({
        success: false,
        error: 'Upload and post failed',
      });
    }
  }
);

// ====================== ERROR HANDLING =========================

// Handle multer errors
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File size too large. Maximum 100MB allowed.',
      });
    }
  }
  
  if (error.message === 'File type not supported') {
    return res.status(400).json({
      success: false,
      error: error.message,
    });
  }

  next(error);
});

// ====================== EXPORT ==================================

export default router;
