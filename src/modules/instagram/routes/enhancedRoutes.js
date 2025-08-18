// Get all user media (media feed)
import { Router } from 'express';
import { instagramAuthController } from '../controllers/authController.js';
import { instagramPostsController } from '../controllers/enhancedPostsController.js';
import { instagramMessagingController } from '../controllers/enhancedMessagingController.js';
import { instagramAuthService } from '../services/enhancedAuthService.js';
import { requireFields } from '../../../shared/middleware/validation.js';
import { errorHandler } from '../../../shared/middleware/errorHandler.js';

const router = Router();
 
// ========================
// AUTHENTICATION ROUTES
// ========================
router.get('/posts/:userId/media', requireFields(['userId'], 'params'), instagramPostsController.getUserMedia);

// Traditional Facebook Login flow
router.get('/auth/init/:userId?', instagramAuthController.initAuth);
router.get('/auth/callback', instagramAuthController.handleCallback);

// Fallback route for incorrect callback path (Facebook sometimes uses this)
router.get('/callback', instagramAuthController.handleCallback);

// Fallback route for incorrect callback path (Facebook sometimes uses this)
router.get('/callback', instagramAuthController.handleCallback);

// Business Login for Instagram flow
router.post('/auth/business/init', requireFields(['redirect_uri'], 'body'), (req, res, next) => {
  // Generate business auth URL
  try {
    const authUrl = instagramAuthService.generateBusinessAuthUrl({
      redirectUri: req.body.redirect_uri,
      state: req.body.state
    });
    res.json({ success: true, authUrl });
  } catch (error) {
    next(error);
  }
});

router.post('/auth/business/callback', requireFields(['code'], 'body'), async (req, res, next) => {
  try {
    const result = await instagramAuthService.handleBusinessCallback(req.body.code, req.body.state);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// Authentication status and management
router.get('/auth/status/:userId', instagramAuthController.getAuthStatus);
router.post('/auth/refresh/:userId', instagramAuthController.refreshTokens);
router.get('/auth/account/:userId', instagramAuthController.getAccountInfo);

// Data deletion endpoint (required by Facebook)
router.post('/auth/deletion', async (req, res) => {
  try {
    const { facebook_id, email, reason } = req.body;
    
    // Log the deletion request
    console.log('Data deletion request received:', {
      facebook_id,
      email,
      reason,
      timestamp: new Date().toISOString(),
      ip: req.ip
    });
    
    // Here you would implement actual data deletion logic
    // For now, we'll just log it and return success
    
    res.json({
      success: true,
      message: 'Data deletion request received and will be processed within 30 days',
      confirmation_id: `DEL_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      url: 'https://revengers.com/deletion-status' // This should be your actual domain
    });
  } catch (error) {
    console.error('Data deletion request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing deletion request'
    });
  }
});

// Data deletion status page
router.get('/auth/deletion/:id', (req, res) => {
  const { id } = req.params;
  res.json({
    confirmation_id: id,
    status: 'pending',
    message: 'Your data deletion request is being processed',
    estimated_completion: '30 days from request date'
  });
});

// ========================
// CONTENT PUBLISHING ROUTES
// ========================

// Media container management
router.post('/posts/:userId/container', requireFields(['userId'], 'params'), instagramPostsController.createContainer);

router.post('/posts/:userId/carousel-container', requireFields(['userId'], 'params'), requireFields(['children'], 'body'), instagramPostsController.createCarouselContainer);

router.get('/posts/:userId/container/:containerId/status', requireFields(['userId', 'containerId'], 'params'), instagramPostsController.checkContainerStatus);

router.post('/posts/:userId/container/:containerId/upload-video', requireFields(['userId', 'containerId'], 'params'), instagramPostsController.uploadVideo);

router.post('/posts/:userId/container/:containerId/publish', requireFields(['userId', 'containerId'], 'params'), instagramPostsController.publishMedia);

// Direct publishing endpoints
router.post('/posts/:userId/image', requireFields(['userId'], 'params'), requireFields(['image_url'], 'body'), instagramPostsController.publishImagePost);

router.post('/posts/:userId/video', requireFields(['userId'], 'params'), requireFields(['video_url'], 'body'), instagramPostsController.publishVideoPost);

router.post('/posts/:userId/reels', requireFields(['userId'], 'params'), requireFields(['video_url'], 'body'), instagramPostsController.publishReelsPost);

router.post('/posts/:userId/carousel', requireFields(['userId'], 'params'), requireFields(['media_items'], 'body'), instagramPostsController.publishCarouselPost);

// Batch publishing
router.post('/posts/:userId/batch', requireFields(['userId'], 'params'), requireFields(['posts'], 'body'), instagramPostsController.batchPublish);

// Publishing utilities
router.get('/posts/:userId/rate-limit', requireFields(['userId'], 'params'), instagramPostsController.getPublishingLimit);

router.get('/posts/:userId/media/:mediaId', requireFields(['userId', 'mediaId'], 'params'), instagramPostsController.getMediaDetails);

// ========================
// MESSAGING ROUTES
// ========================

// Send messages
router.post('/messages/:userId/send/text', requireFields(['userId'], 'params'), requireFields(['recipient_id', 'message_text'], 'body'), instagramMessagingController.sendTextMessage);

router.post('/messages/:userId/send/media', requireFields(['userId'], 'params'), requireFields(['recipient_id', 'media_type', 'media_url'], 'body'), instagramMessagingController.sendMediaMessage);

router.post('/messages/:userId/send/quick-reply', requireFields(['userId'], 'params'), requireFields(['recipient_id', 'message_text', 'quick_replies'], 'body'), instagramMessagingController.sendQuickReplyMessage);

router.post('/messages/:userId/send/ice-breaker', requireFields(['userId'], 'params'), requireFields(['recipient_id', 'question', 'call_to_actions'], 'body'), instagramMessagingController.sendIceBreakerMessage);

// Bulk messaging
router.post('/messages/:userId/send/bulk', requireFields(['userId'], 'params'), requireFields(['messages'], 'body'), instagramMessagingController.bulkSendMessages);

// Conversations management
router.get('/messages/:userId/conversations', requireFields(['userId'], 'params'), instagramMessagingController.getConversations);

router.get('/messages/:userId/conversations/:conversationId/messages', requireFields(['userId', 'conversationId'], 'params'), instagramMessagingController.getConversationMessages);

router.post('/messages/:userId/conversations/:conversationId/read', requireFields(['userId', 'conversationId'], 'params'), instagramMessagingController.markConversationAsRead);

// User profiles
router.get('/messages/:userId/users/:igUserId/profile', requireFields(['userId', 'igUserId'], 'params'), instagramMessagingController.getUserProfile);

// Automation and ice breakers
router.post('/messages/:userId/ice-breakers/setup', requireFields(['userId'], 'params'), requireFields(['questions'], 'body'), instagramMessagingController.setupIceBreakers);

router.post('/messages/:userId/automation/flows', requireFields(['userId'], 'params'), instagramMessagingController.createAutomatedFlow);

// Messaging utilities
router.get('/messages/:userId/insights', requireFields(['userId'], 'params'), instagramMessagingController.getMessagingInsights);

router.get('/messages/:userId/stats', requireFields(['userId'], 'params'), instagramMessagingController.getConversationStats);

// Individual message CRUD operations
router.get('/messages/:userId/message/:messageId', requireFields(['userId', 'messageId'], 'params'), instagramMessagingController.getMessage);

router.put('/messages/:userId/message/:messageId/status', requireFields(['userId', 'messageId'], 'params'), instagramMessagingController.updateMessageStatus);

router.delete('/messages/:userId/message/:messageId', requireFields(['userId', 'messageId'], 'params'), instagramMessagingController.deleteMessage);

// Advanced conversation operations
router.post('/messages/:userId/conversations/:conversationId/archive', requireFields(['userId', 'conversationId'], 'params'), instagramMessagingController.archiveConversation);

router.get('/messages/:userId/conversations/:conversationId/analytics', requireFields(['userId', 'conversationId'], 'params'), instagramMessagingController.getConversationAnalytics);

// Bulk operations
router.post('/messages/:userId/conversations/bulk-read', requireFields(['userId'], 'params'), requireFields(['conversation_ids'], 'body'), instagramMessagingController.bulkMarkConversationsRead);

// Search functionality
router.get('/messages/:userId/search', requireFields(['userId'], 'params'), requireFields(['query'], 'query'), instagramMessagingController.searchMessages);

// Webhook handling
router.post('/webhook/messages', instagramMessagingController.handleWebhook);

// Webhook verification (for Meta webhook verification)
router.get('/webhook/messages', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  // Verify webhook (replace with your actual verify token)
  const VERIFY_TOKEN = process.env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN || 'your_verify_token';

  if (mode && token) {
    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      console.log('Instagram webhook verified');
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  } else {
    res.sendStatus(400);
  }
});

// ========================
// UTILITY ROUTES
// ========================

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Instagram Module',
    timestamp: new Date().toISOString(),
    version: '2.0.0'
  });
});

// API documentation endpoint
router.get('/docs', (req, res) => {
  res.json({
    service: 'Instagram Business API Integration',
    version: '2.0.0',
    features: [
      'Business Login for Instagram',
      'Traditional Facebook Login',
      'Content Publishing (Images, Videos, Reels, Carousels)',
      'Resumable Video Uploads',
      'Instagram Messaging',
      'Ice Breakers and Quick Replies',
      'Automated Response Flows',
      'Rate Limit Management',
      'Messaging Insights',
      'Webhook Support'
    ],
    endpoints: {
      auth: '/api/instagram/auth/*',
      posts: '/api/instagram/posts/*',
      messages: '/api/instagram/messages/*',
      webhook: '/api/instagram/webhook/*'
    },
    documentation: 'https://developers.facebook.com/docs/instagram-platform'
  });
});

// Error handling middleware
router.use(errorHandler);

export default router;
