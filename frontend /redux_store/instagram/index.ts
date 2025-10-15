// ====================== INSTAGRAM MODULE EXPORTS ================

// Slices
export { default as instagramAuthReducer } from './instagramAuth.slice';
export { default as instagramPostsReducer } from './instagramPosts.slice';
export { default as instagramMessagingReducer } from './instagramMessaging.slice';
export { default as instagramCommentsReducer } from './instagramComments.slice';
export { default as instagramUsersReducer } from './instagramUsers.slice';

// Actions
export {
  clearInstagramError,
  resetInstagramAuth,
  setInstagramAuthData,
} from './instagramAuth.slice';

export {
  clearInstagramPostsError,
  setCurrentMedia,
  setCurrentContainer,
  setFilters,
  clearFilters,
  updateMediaInList,
  removeMediaFromList,
  updateContainerInList,
  resetInstagramPosts,
} from './instagramPosts.slice';

export {
  clearInstagramMessagingError,
  setCurrentConversation,
  setCurrentMessage,
  setFilters as setMessagingFilters,
  clearFilters as clearMessagingFilters,
  updateConversationInList,
  updateMessageInList,
  addMessageToConversation,
  markConversationAsRead,
  updateConversationUnreadCount,
  resetInstagramMessaging,
} from './instagramMessaging.slice';

export {
  clearInstagramCommentsError,
  setCurrentComment,
  setCurrentMediaId,
  setFilters as setCommentFilters,
  clearFilters as clearCommentFilters,
  updateCommentInList,
  removeCommentFromList,
  addReplyToComment,
  updateCommentVisibility,
  updateCommentLikes,
  resetInstagramComments,
} from './instagramComments.slice';

export {
  clearInstagramUsersError,
  setCurrentUser,
  updateUserInState,
  clearExportData,
  resetInstagramUsers,
} from './instagramUsers.slice';

// Thunks
export {
  initInstagramAuth,
  handleInstagramCallback,
  initInstagramBusinessAuth,
  handleInstagramBusinessCallback,
  getInstagramAuthStatus,
  refreshInstagramTokens,
  getInstagramAccountInfo,
  requestDataDeletion,
  getDataDeletionStatus,
  checkInstagramAuth,
  disconnectInstagram,
  getInstagramHealth,
  getInstagramDocs,
} from './instagramAuth.thunk';

export {
  createInstagramContainer,
  createInstagramCarouselContainer,
  checkInstagramContainerStatus,
  uploadInstagramVideo,
  publishInstagramMedia,
  publishInstagramImagePost,
  publishInstagramVideoPost,
  publishInstagramReelsPost,
  publishInstagramCarouselPost,
  batchPublishInstagramPosts,
  getInstagramPublishingLimit,
  getInstagramMediaDetails,
  getUserInstagramMedia,
  getFilteredInstagramMedia,
  getInstagramMediaAnalytics,
  getInstagramMediaInsights,
  searchInstagramMedia,
} from './instagramPosts.thunk';

export {
  sendInstagramTextMessage,
  sendInstagramMediaMessage,
  sendInstagramQuickReplyMessage,
  sendInstagramIceBreakerMessage,
  sendInstagramBulkMessages,
  getInstagramConversations,
  getInstagramConversationMessages,
  markInstagramConversationAsRead,
  getInstagramUserProfile,
  setupInstagramIceBreakers,
  createInstagramAutomatedFlow,
  getInstagramMessagingInsights,
  getInstagramConversationStats,
  getInstagramMessage,
  updateInstagramMessageStatus,
  deleteInstagramMessage,
  archiveInstagramConversation,
  getInstagramConversationAnalytics,
  bulkMarkInstagramConversationsRead,
  searchInstagramMessages,
  handleInstagramMessagingWebhook,
} from './instagramMessaging.thunk';

export {
  getInstagramMediaComments,
  getInstagramComment,
  getInstagramCommentReplies,
  replyToInstagramComment,
  sendInstagramPrivateReply,
  hideInstagramComment,
  unhideInstagramComment,
  toggleInstagramCommentVisibility,
  deleteInstagramComment,
  enableInstagramMediaComments,
  disableInstagramMediaComments,
  getInstagramCommentAnalytics,
  searchInstagramComments,
  bulkModerateInstagramComments,
  getInstagramModerationSummary,
  handleInstagramCommentWebhook,
  getFilteredInstagramComments,
  getInstagramCommentInsights,
} from './instagramComments.thunk';

export {
  getInstagramUser,
  updateInstagramUser,
  deleteInstagramUser,
  getInstagramUserStats,
  getInstagramUserActivity,
  getInstagramUserInsights,
  getInstagramMediaInsights,
  getInstagramFollowers,
  deactivateInstagramUser,
  exportInstagramUserData,
  getInstagramUserAnalytics,
  getInstagramUserDashboard,
  searchInstagramUsers,
  getInstagramUserDetails,
} from './instagramUsers.thunk';

// Hooks
export {
  useInstagramAuth,
  useInstagramPosts,
  useInstagramMessaging,
  useInstagramComments,
  useInstagramUsers,
  useInstagram,
} from './instagram.hooks';

// Types
export type {
  InstagramAuthState,
  InstagramAuthResponse,
  InstagramBusinessAuthPayload,
  InstagramBusinessCallbackPayload,
  InstagramMedia,
  InstagramMediaCreatePayload,
  InstagramCarouselPayload,
  InstagramBatchPublishPayload,
  InstagramContainer,
  InstagramContainerCreatePayload,
  InstagramCarouselContainerPayload,
  InstagramVideoUploadPayload,
  InstagramMessage,
  InstagramConversation,
  InstagramUserProfile,
  InstagramIceBreakerSetup,
  InstagramAutomatedFlow,
  InstagramMessagingInsights,
  InstagramConversationAnalytics,
  InstagramTextMessagePayload,
  InstagramMediaMessagePayload,
  InstagramQuickReplyPayload,
  InstagramIceBreakerPayload,
  InstagramBulkMessagePayload,
  InstagramComment,
  InstagramCommentCreatePayload,
  InstagramCommentReplyPayload,
  InstagramPrivateReplyPayload,
  InstagramCommentBulkModeratePayload,
  InstagramCommentSearchParams,
  InstagramCommentAnalytics,
  InstagramUser,
  InstagramUserStats,
  InstagramUserActivity,
  InstagramUserInsights,
  InstagramMediaInsights,
  InstagramUserUpdatePayload,
  InstagramFollowersInfo,
  InstagramApiResponse,
  InstagramPaginationResponse,
  InstagramError,
  InstagramLoadingState,
  InstagramMediaFilters,
  InstagramMessageFilters,
  InstagramCommentFilters,
  InstagramSearchParams,
  InstagramAnalytics,
  InstagramWebhookEvent,
  InstagramRateLimit,
  InstagramRateLimitInfo,
} from '../../lib/types/instagram.types';
