import express from 'express';
import { instagramCommentsController } from '../controllers/enhancedCommentsController.js';

const router = express.Router();

// ============================================================================
// INSTAGRAM COMMENTS CRUD ROUTES - Complete Comment Management System
// ============================================================================

/**
 * @route GET /api/instagram/comments/:userId/media/:mediaId/comments
 * @desc Get all comments for a specific media object
 * @access Private
 * @queryParams {number} limit - Number of comments to retrieve (default: 25)
 * @queryParams {string} before - Pagination cursor for previous page
 * @queryParams {string} after - Pagination cursor for next page
 * @queryParams {string} fields - Comma-separated list of fields to include
 */
router.get('/:userId/media/:mediaId/comments', instagramCommentsController.getMediaComments);

/**
 * @route GET /api/instagram/comments/:userId/comment/:commentId
 * @desc Get specific comment details
 * @access Private
 * @queryParams {string} fields - Comma-separated list of fields to include
 */
router.get('/:userId/comment/:commentId', instagramCommentsController.getComment);

/**
 * @route GET /api/instagram/comments/:userId/comment/:commentId/replies
 * @desc Get replies to a specific comment
 * @access Private
 * @queryParams {number} limit - Number of replies to retrieve (default: 25)
 * @queryParams {string} before - Pagination cursor for previous page
 * @queryParams {string} after - Pagination cursor for next page
 * @queryParams {string} fields - Comma-separated list of fields to include
 */
router.get('/:userId/comment/:commentId/replies', instagramCommentsController.getCommentReplies);

/**
 * @route POST /api/instagram/comments/:userId/comment/:commentId/reply
 * @desc Reply to a specific comment
 * @access Private
 * @body {string} message - The reply message text
 */
router.post('/:userId/comment/:commentId/reply', instagramCommentsController.replyToComment);

/**
 * @route POST /api/instagram/comments/:userId/comment/:commentId/private-reply
 * @desc Send private message reply to commenter
 * @access Private
 * @body {string} message - The private message text
 */
router.post('/:userId/comment/:commentId/private-reply', instagramCommentsController.sendPrivateReply);

/**
 * @route POST /api/instagram/comments/:userId/comment/:commentId/hide
 * @desc Hide a specific comment
 * @access Private
 */
router.post('/:userId/comment/:commentId/hide', instagramCommentsController.hideComment);

/**
 * @route POST /api/instagram/comments/:userId/comment/:commentId/unhide
 * @desc Unhide a specific comment
 * @access Private
 */
router.post('/:userId/comment/:commentId/unhide', instagramCommentsController.unhideComment);

/**
 * @route POST /api/instagram/comments/:userId/comment/:commentId/toggle-visibility
 * @desc Toggle comment visibility (hide/unhide)
 * @access Private
 * @body {boolean} hide - Whether to hide (true) or unhide (false) the comment
 */
router.post('/:userId/comment/:commentId/toggle-visibility', instagramCommentsController.toggleCommentVisibility);

/**
 * @route DELETE /api/instagram/comments/:userId/comment/:commentId
 * @desc Delete a specific comment
 * @access Private
 */
router.delete('/:userId/comment/:commentId', instagramCommentsController.deleteComment);

/**
 * @route POST /api/instagram/comments/:userId/media/:mediaId/enable-comments
 * @desc Enable comments on a media object
 * @access Private
 */
router.post('/:userId/media/:mediaId/enable-comments', instagramCommentsController.enableMediaComments);

/**
 * @route POST /api/instagram/comments/:userId/media/:mediaId/disable-comments
 * @desc Disable comments on a media object
 * @access Private
 */
router.post('/:userId/media/:mediaId/disable-comments', instagramCommentsController.disableMediaComments);

/**
 * @route GET /api/instagram/comments/:userId/media/:mediaId/analytics
 * @desc Get comment analytics for a media object
 * @access Private
 */
router.get('/:userId/media/:mediaId/analytics', instagramCommentsController.getCommentAnalytics);

/**
 * @route GET /api/instagram/comments/:userId/media/:mediaId/search
 * @desc Search comments by text content
 * @access Private
 * @queryParams {string} query - Search query text
 * @queryParams {boolean} case_sensitive - Whether search is case sensitive (default: false)
 */
router.get('/:userId/media/:mediaId/search', instagramCommentsController.searchComments);

/**
 * @route POST /api/instagram/comments/:userId/bulk-moderate
 * @desc Perform bulk moderation actions on multiple comments
 * @access Private
 * @body {Array} operations - Array of moderation operations
 * @body.operations {string} comment_id - Comment ID to moderate
 * @body.operations {string} action - Action to perform: 'hide', 'unhide', 'delete', 'reply', 'private_reply'
 * @body.operations {string} [message] - Message text for reply actions
 */
router.post('/:userId/bulk-moderate', instagramCommentsController.bulkModerateComments);

/**
 * @route GET /api/instagram/comments/:userId/media/:mediaId/moderation-summary
 * @desc Get comment moderation summary for a media object
 * @access Private
 * @queryParams {number} days - Number of days to include in summary (default: 7)
 */
router.get('/:userId/media/:mediaId/moderation-summary', instagramCommentsController.getModerationSummary);

/**
 * @route POST /api/instagram/comments/webhook
 * @desc Handle Instagram comment webhooks
 * @access Public (webhook endpoint)
 */
router.post('/webhook', instagramCommentsController.handleCommentWebhook);

// ============================================================================
// ROUTE SUMMARY - Instagram Comments CRUD Operations
// ============================================================================
/**
 * COMPLETE INSTAGRAM COMMENTS CRUD IMPLEMENTATION:
 * 
 * CREATE Operations:
 * - POST /:userId/comment/:commentId/reply - Reply to comments
 * - POST /:userId/comment/:commentId/private-reply - Send private replies
 * 
 * READ Operations:
 * - GET /:userId/media/:mediaId/comments - Get all media comments
 * - GET /:userId/comment/:commentId - Get specific comment
 * - GET /:userId/comment/:commentId/replies - Get comment replies
 * - GET /:userId/media/:mediaId/analytics - Get comment analytics
 * - GET /:userId/media/:mediaId/search - Search comments by text
 * - GET /:userId/media/:mediaId/moderation-summary - Get moderation summary
 * 
 * UPDATE Operations:
 * - POST /:userId/comment/:commentId/hide - Hide comments
 * - POST /:userId/comment/:commentId/unhide - Unhide comments
 * - POST /:userId/comment/:commentId/toggle-visibility - Toggle visibility
 * - POST /:userId/media/:mediaId/enable-comments - Enable media comments
 * - POST /:userId/media/:mediaId/disable-comments - Disable media comments
 * 
 * DELETE Operations:
 * - DELETE /:userId/comment/:commentId - Delete comments
 * 
 * BULK Operations:
 * - POST /:userId/bulk-moderate - Bulk comment moderation
 * 
 * WEBHOOK Operations:
 * - POST /webhook - Handle comment webhooks
 * 
 * Total Routes: 16 comprehensive comment management endpoints
 * 
 * Features Implemented:
 * ✅ Get media comments with pagination
 * ✅ Get specific comment details
 * ✅ Get comment replies
 * ✅ Reply to comments publicly
 * ✅ Send private replies to commenters
 * ✅ Hide/unhide comments
 * ✅ Delete comments
 * ✅ Enable/disable comments on media
 * ✅ Comment analytics and insights
 * ✅ Search comments by text
 * ✅ Bulk moderation operations
 * ✅ Comment webhook handling
 * ✅ Moderation summary reports
 * 
 * Instagram Business API Features Covered:
 * ✅ GET /<IG_MEDIA_ID>/comments
 * ✅ GET /<IG_COMMENT_ID>
 * ✅ GET /<IG_COMMENT_ID>/replies
 * ✅ POST /<IG_COMMENT_ID>/replies
 * ✅ DELETE /<IG_COMMENT_ID>
 * ✅ POST /<IG_COMMENT_ID>?hide=<BOOLEAN>
 * ✅ POST /<IG_MEDIA_ID>?comment_enabled=<BOOLEAN>
 * ✅ Instagram Direct Messages for private replies
 * ✅ Webhook subscriptions for comments and live_comments
 * 
 * Required Permissions:
 * ✅ instagram_business_manage_comments
 * ✅ instagram_manage_comments
 * ✅ instagram_business_basic
 * ✅ pages_messaging (for private replies)
 */

export default router;
