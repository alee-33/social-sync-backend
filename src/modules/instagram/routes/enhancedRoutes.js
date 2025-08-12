import { Router } from 'express';
import { instagramAuthController } from '../controllers/authController.js';
import { instagramPostsController } from '../controllers/enhancedPostsController.js';
import { instagramMessagingController } from '../controllers/enhancedMessagingController.js';
import { instagramAuthService } from '../services/enhancedAuthService.js';
import { validateRequest } from '../../../shared/middleware/validation.js';
import { errorHandler } from '../../../shared/middleware/errorHandler.js';

const router = Router();

// ========================
// AUTHENTICATION ROUTES
// ========================

// Traditional Facebook Login flow
router.get('/auth/init/:userId?', instagramAuthController.initAuth);
router.get('/auth/callback', instagramAuthController.handleCallback);

// Fallback route for incorrect callback path (Facebook sometimes uses this)
router.get('/callback', instagramAuthController.handleCallback);

// Fallback route for incorrect callback path (Facebook sometimes uses this)
router.get('/callback', instagramAuthController.handleCallback);

// Business Login for Instagram flow
router.post('/auth/business/init', validateRequest([
  'body.redirect_uri'
]), (req, res, next) => {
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

router.post('/auth/business/callback', validateRequest([
  'body.code'
]), async (req, res, next) => {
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
router.post('/posts/:userId/container', validateRequest([
  'params.userId'
]), instagramPostsController.createContainer);

router.post('/posts/:userId/carousel-container', validateRequest([
  'params.userId',
  'body.children'
]), instagramPostsController.createCarouselContainer);

router.get('/posts/:userId/container/:containerId/status', validateRequest([
  'params.userId',
  'params.containerId'
]), instagramPostsController.checkContainerStatus);

router.post('/posts/:userId/container/:containerId/upload-video', validateRequest([
  'params.userId',
  'params.containerId'
]), instagramPostsController.uploadVideo);

router.post('/posts/:userId/container/:containerId/publish', validateRequest([
  'params.userId',
  'params.containerId'
]), instagramPostsController.publishMedia);

// Direct publishing endpoints
router.post('/posts/:userId/image', validateRequest([
  'params.userId',
  'body.image_url'
]), instagramPostsController.publishImagePost);

router.post('/posts/:userId/video', validateRequest([
  'params.userId',
  'body.video_url'
]), instagramPostsController.publishVideoPost);

router.post('/posts/:userId/reels', validateRequest([
  'params.userId',
  'body.video_url'
]), instagramPostsController.publishReelsPost);

router.post('/posts/:userId/carousel', validateRequest([
  'params.userId',
  'body.media_items'
]), instagramPostsController.publishCarouselPost);

// Batch publishing
router.post('/posts/:userId/batch', validateRequest([
  'params.userId',
  'body.posts'
]), instagramPostsController.batchPublish);

// Publishing utilities
router.get('/posts/:userId/rate-limit', validateRequest([
  'params.userId'
]), instagramPostsController.getPublishingLimit);

router.get('/posts/:userId/media/:mediaId', validateRequest([
  'params.userId',
  'params.mediaId'
]), instagramPostsController.getMediaDetails);

// ========================
// MESSAGING ROUTES
// ========================

// Send messages
router.post('/messages/:userId/send/text', validateRequest([
  'params.userId',
  'body.recipient_id',
  'body.message_text'
]), instagramMessagingController.sendTextMessage);

router.post('/messages/:userId/send/media', validateRequest([
  'params.userId',
  'body.recipient_id',
  'body.media_type',
  'body.media_url'
]), instagramMessagingController.sendMediaMessage);

router.post('/messages/:userId/send/quick-reply', validateRequest([
  'params.userId',
  'body.recipient_id',
  'body.message_text',
  'body.quick_replies'
]), instagramMessagingController.sendQuickReplyMessage);

router.post('/messages/:userId/send/ice-breaker', validateRequest([
  'params.userId',
  'body.recipient_id',
  'body.question',
  'body.call_to_actions'
]), instagramMessagingController.sendIceBreakerMessage);

// Bulk messaging
router.post('/messages/:userId/send/bulk', validateRequest([
  'params.userId',
  'body.messages'
]), instagramMessagingController.bulkSendMessages);

// Conversations management
router.get('/messages/:userId/conversations', validateRequest([
  'params.userId'
]), instagramMessagingController.getConversations);

router.get('/messages/:userId/conversations/:conversationId/messages', validateRequest([
  'params.userId',
  'params.conversationId'
]), instagramMessagingController.getConversationMessages);

router.post('/messages/:userId/conversations/:conversationId/read', validateRequest([
  'params.userId',
  'params.conversationId'
]), instagramMessagingController.markConversationAsRead);

// User profiles
router.get('/messages/:userId/users/:igUserId/profile', validateRequest([
  'params.userId',
  'params.igUserId'
]), instagramMessagingController.getUserProfile);

// Automation and ice breakers
router.post('/messages/:userId/ice-breakers/setup', validateRequest([
  'params.userId',
  'body.questions'
]), instagramMessagingController.setupIceBreakers);

router.post('/messages/:userId/automation/flows', validateRequest([
  'params.userId'
]), instagramMessagingController.createAutomatedFlow);

// Messaging utilities
router.get('/messages/:userId/insights', validateRequest([
  'params.userId'
]), instagramMessagingController.getMessagingInsights);

router.get('/messages/:userId/stats', validateRequest([
  'params.userId'
]), instagramMessagingController.getConversationStats);

// Individual message CRUD operations
router.get('/messages/:userId/message/:messageId', validateRequest([
  'params.userId',
  'params.messageId'
]), instagramMessagingController.getMessage);

router.put('/messages/:userId/message/:messageId/status', validateRequest([
  'params.userId',
  'params.messageId'
]), instagramMessagingController.updateMessageStatus);

router.delete('/messages/:userId/message/:messageId', validateRequest([
  'params.userId',
  'params.messageId'
]), instagramMessagingController.deleteMessage);

// Advanced conversation operations
router.post('/messages/:userId/conversations/:conversationId/archive', validateRequest([
  'params.userId',
  'params.conversationId'
]), instagramMessagingController.archiveConversation);

router.get('/messages/:userId/conversations/:conversationId/analytics', validateRequest([
  'params.userId',
  'params.conversationId'
]), instagramMessagingController.getConversationAnalytics);

// Bulk operations
router.post('/messages/:userId/conversations/bulk-read', validateRequest([
  'params.userId',
  'body.conversation_ids'
]), instagramMessagingController.bulkMarkConversationsRead);

// Search functionality
router.get('/messages/:userId/search', validateRequest([
  'params.userId',
  'query.query'
]), instagramMessagingController.searchMessages);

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
