import express from 'express';
import enhancedRoutes from './enhancedRoutes.js';
import enhancedComments from './enhancedComments.js';
import authRoutes from './auth.js';
import postsRoutes from './posts.js';
import usersRoutes from './users.js';

const router = express.Router();

// Mount enhanced routes (primary - contains all latest Instagram API features)
router.use('/', enhancedRoutes);

// Mount enhanced comment routes (complete Instagram Comments CRUD)
router.use('/comments', enhancedComments);

// Mount legacy routes for backward compatibility
router.use('/legacy/auth', authRoutes);
router.use('/legacy/posts', postsRoutes);
router.use('/legacy/users', usersRoutes);

// Health check for Instagram module
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Instagram module is healthy - Enhanced API v2.1',
    timestamp: new Date().toISOString(),
    version: '2.1.0',
    features: [
      'Business Login for Instagram',
      'Traditional Facebook Login',
      'Content Publishing (Images, Videos, Reels, Carousels)',
      'Resumable Video Uploads',
      'Instagram Messaging API (Complete CRUD)',
      'Instagram Comments API (Complete CRUD)',
      'Ice Breakers and Quick Replies',
      'Automated Response Flows',
      'Comment Moderation & Analytics',
      'Bulk Comment Operations',
      'Rate Limit Management',
      'Messaging & Comment Insights',
      'Webhook Support (Messages & Comments)'
    ],
    endpoints: {
      messaging: '18 endpoints - Full Instagram Messaging CRUD',
      comments: '16 endpoints - Full Instagram Comments CRUD',
      content: '15 endpoints - Content Publishing & Management',
      auth: '8 endpoints - Enhanced Authentication',
      webhooks: '4 endpoints - Real-time Updates'
    },
    api_documentation: '/api/instagram/docs'
  });
});

export default router;
