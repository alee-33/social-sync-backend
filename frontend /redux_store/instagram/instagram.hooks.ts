import { useAppDispatch, useAppSelector } from '../hooks';
import {
  // Auth Actions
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
  
  // Posts Actions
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
  
  // Messaging Actions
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
  
  // Comments Actions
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
  
  // Users Actions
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
} from './instagramAuth.thunk';
import {
  InstagramBusinessAuthPayload,
  InstagramBusinessCallbackPayload,
  InstagramMediaCreatePayload,
  InstagramCarouselPayload,
  InstagramBatchPublishPayload,
  InstagramContainerCreatePayload,
  InstagramCarouselContainerPayload,
  InstagramVideoUploadPayload,
  InstagramTextMessagePayload,
  InstagramMediaMessagePayload,
  InstagramQuickReplyPayload,
  InstagramIceBreakerPayload,
  InstagramBulkMessagePayload,
  InstagramCommentCreatePayload,
  InstagramCommentReplyPayload,
  InstagramPrivateReplyPayload,
  InstagramCommentBulkModeratePayload,
  InstagramCommentSearchParams,
  InstagramUserUpdatePayload,
  InstagramMediaFilters,
  InstagramMessageFilters,
  InstagramCommentFilters,
} from '../../lib/types/instagram.types';

// ====================== INSTAGRAM AUTH HOOKS ====================

export const useInstagramAuth = () => {
  const dispatch = useAppDispatch();
  const authState = useAppSelector((state) => state.instagramAuth);

  const initAuth = (userId?: string) => {
    return dispatch(initInstagramAuth({ userId }));
  };

  const handleCallback = (code: string, state?: string) => {
    return dispatch(handleInstagramCallback({ code, state }));
  };

  const initBusinessAuth = (payload: InstagramBusinessAuthPayload) => {
    return dispatch(initInstagramBusinessAuth(payload));
  };

  const handleBusinessCallback = (payload: InstagramBusinessCallbackPayload) => {
    return dispatch(handleInstagramBusinessCallback(payload));
  };

  const getAuthStatus = (userId: string) => {
    return dispatch(getInstagramAuthStatus({ userId }));
  };

  const refreshTokens = (userId: string) => {
    return dispatch(refreshInstagramTokens({ userId }));
  };

  const getAccountInfo = (userId: string) => {
    return dispatch(getInstagramAccountInfo({ userId }));
  };

  const requestDeletion = (payload: { facebook_id?: string; email?: string; reason?: string }) => {
    return dispatch(requestDataDeletion(payload));
  };

  const getDeletionStatus = (id: string) => {
    return dispatch(getDataDeletionStatus({ id }));
  };

  const checkAuth = (userId: string) => {
    return dispatch(checkInstagramAuth({ userId }));
  };

  const disconnect = (userId: string) => {
    return dispatch(disconnectInstagram({ userId }));
  };

  const getHealth = () => {
    return dispatch(getInstagramHealth());
  };

  const getDocs = () => {
    return dispatch(getInstagramDocs());
  };

  return {
    // State
    ...authState,
    
    // Actions
    initAuth,
    handleCallback,
    initBusinessAuth,
    handleBusinessCallback,
    getAuthStatus,
    refreshTokens,
    getAccountInfo,
    requestDeletion,
    getDeletionStatus,
    checkAuth,
    disconnect,
    getHealth,
    getDocs,
  };
};

// ====================== INSTAGRAM POSTS HOOKS ===================

export const useInstagramPosts = () => {
  const dispatch = useAppDispatch();
  const postsState = useAppSelector((state) => state.instagramPosts);

  const createContainer = (userId: string, payload: InstagramContainerCreatePayload) => {
    return dispatch(createInstagramContainer({ userId, payload }));
  };

  const createCarouselContainer = (userId: string, payload: InstagramCarouselContainerPayload) => {
    return dispatch(createInstagramCarouselContainer({ userId, payload }));
  };

  const checkContainerStatus = (userId: string, containerId: string) => {
    return dispatch(checkInstagramContainerStatus({ userId, containerId }));
  };

  const uploadVideo = (userId: string, containerId: string, payload: InstagramVideoUploadPayload) => {
    return dispatch(uploadInstagramVideo({ userId, containerId, payload }));
  };

  const publishMedia = (userId: string, containerId: string) => {
    return dispatch(publishInstagramMedia({ userId, containerId }));
  };

  const publishImagePost = (userId: string, payload: InstagramMediaCreatePayload) => {
    return dispatch(publishInstagramImagePost({ userId, payload }));
  };

  const publishVideoPost = (userId: string, payload: InstagramMediaCreatePayload) => {
    return dispatch(publishInstagramVideoPost({ userId, payload }));
  };

  const publishReelsPost = (userId: string, payload: InstagramMediaCreatePayload) => {
    return dispatch(publishInstagramReelsPost({ userId, payload }));
  };

  const publishCarouselPost = (userId: string, payload: InstagramCarouselPayload) => {
    return dispatch(publishInstagramCarouselPost({ userId, payload }));
  };

  const batchPublish = (userId: string, payload: InstagramBatchPublishPayload) => {
    return dispatch(batchPublishInstagramPosts({ userId, payload }));
  };

  const getPublishingLimit = (userId: string) => {
    return dispatch(getInstagramPublishingLimit({ userId }));
  };

  const getMediaDetails = (userId: string, mediaId: string) => {
    return dispatch(getInstagramMediaDetails({ userId, mediaId }));
  };

  const getUserMedia = (userId: string, filters?: InstagramMediaFilters, limit?: number, offset?: number, cursor?: string) => {
    return dispatch(getUserInstagramMedia({ userId, filters, limit, offset, cursor }));
  };

  const getFilteredMedia = (userId: string, filters: InstagramMediaFilters, sortBy?: 'date' | 'engagement' | 'likes' | 'comments', sortOrder?: 'asc' | 'desc', limit?: number, offset?: number) => {
    return dispatch(getFilteredInstagramMedia({ userId, filters, sortBy, sortOrder, limit, offset }));
  };

  const getMediaAnalytics = (userId: string, mediaId: string, period?: string) => {
    return dispatch(getInstagramMediaAnalytics({ userId, mediaId, period }));
  };

  const getMediaInsights = (userId: string, mediaId: string, metrics?: string[]) => {
    return dispatch(getInstagramMediaInsights({ userId, mediaId, metrics }));
  };

  const searchMedia = (userId: string, query: string, limit?: number, offset?: number) => {
    return dispatch(searchInstagramMedia({ userId, query, limit, offset }));
  };

  return {
    // State
    ...postsState,
    
    // Actions
    createContainer,
    createCarouselContainer,
    checkContainerStatus,
    uploadVideo,
    publishMedia,
    publishImagePost,
    publishVideoPost,
    publishReelsPost,
    publishCarouselPost,
    batchPublish,
    getPublishingLimit,
    getMediaDetails,
    getUserMedia,
    getFilteredMedia,
    getMediaAnalytics,
    getMediaInsights,
    searchMedia,
  };
};

// ====================== INSTAGRAM MESSAGING HOOKS ================

export const useInstagramMessaging = () => {
  const dispatch = useAppDispatch();
  const messagingState = useAppSelector((state) => state.instagramMessaging);

  const sendTextMessage = (userId: string, payload: InstagramTextMessagePayload) => {
    return dispatch(sendInstagramTextMessage({ userId, payload }));
  };

  const sendMediaMessage = (userId: string, payload: InstagramMediaMessagePayload) => {
    return dispatch(sendInstagramMediaMessage({ userId, payload }));
  };

  const sendQuickReplyMessage = (userId: string, payload: InstagramQuickReplyPayload) => {
    return dispatch(sendInstagramQuickReplyMessage({ userId, payload }));
  };

  const sendIceBreakerMessage = (userId: string, payload: InstagramIceBreakerPayload) => {
    return dispatch(sendInstagramIceBreakerMessage({ userId, payload }));
  };

  const sendBulkMessages = (userId: string, payload: InstagramBulkMessagePayload) => {
    return dispatch(sendInstagramBulkMessages({ userId, payload }));
  };

  const getConversations = (userId: string, filters?: InstagramMessageFilters, limit?: number, offset?: number, cursor?: string) => {
    return dispatch(getInstagramConversations({ userId, filters, limit, offset, cursor }));
  };

  const getConversationMessages = (userId: string, conversationId: string, filters?: InstagramMessageFilters, limit?: number, offset?: number, cursor?: string) => {
    return dispatch(getInstagramConversationMessages({ userId, conversationId, filters, limit, offset, cursor }));
  };

  const markConversationAsRead = (userId: string, conversationId: string) => {
    return dispatch(markInstagramConversationAsRead({ userId, conversationId }));
  };

  const getUserProfile = (userId: string, igUserId: string) => {
    return dispatch(getInstagramUserProfile({ userId, igUserId }));
  };

  const setupIceBreakers = (userId: string, payload: any) => {
    return dispatch(setupInstagramIceBreakers({ userId, payload }));
  };

  const createAutomatedFlow = (userId: string, payload: any) => {
    return dispatch(createInstagramAutomatedFlow({ userId, payload }));
  };

  const getMessagingInsights = (userId: string, period?: string, since?: string, until?: string) => {
    return dispatch(getInstagramMessagingInsights({ userId, period, since, until }));
  };

  const getConversationStats = (userId: string) => {
    return dispatch(getInstagramConversationStats({ userId }));
  };

  const getMessage = (userId: string, messageId: string) => {
    return dispatch(getInstagramMessage({ userId, messageId }));
  };

  const updateMessageStatus = (userId: string, messageId: string, status: string) => {
    return dispatch(updateInstagramMessageStatus({ userId, messageId, status }));
  };

  const deleteMessage = (userId: string, messageId: string) => {
    return dispatch(deleteInstagramMessage({ userId, messageId }));
  };

  const archiveConversation = (userId: string, conversationId: string) => {
    return dispatch(archiveInstagramConversation({ userId, conversationId }));
  };

  const getConversationAnalytics = (userId: string, conversationId: string, period?: string, since?: string, until?: string) => {
    return dispatch(getInstagramConversationAnalytics({ userId, conversationId, period, since, until }));
  };

  const bulkMarkConversationsRead = (userId: string, conversationIds: string[]) => {
    return dispatch(bulkMarkInstagramConversationsRead({ userId, conversationIds }));
  };

  const searchMessages = (userId: string, query: string, limit?: number, conversation_id?: string, date_from?: string, date_to?: string) => {
    return dispatch(searchInstagramMessages({ userId, query, limit, conversation_id, date_from, date_to }));
  };

  const handleWebhook = (webhookData: any) => {
    return dispatch(handleInstagramMessagingWebhook(webhookData));
  };

  return {
    // State
    ...messagingState,
    
    // Actions
    sendTextMessage,
    sendMediaMessage,
    sendQuickReplyMessage,
    sendIceBreakerMessage,
    sendBulkMessages,
    getConversations,
    getConversationMessages,
    markConversationAsRead,
    getUserProfile,
    setupIceBreakers,
    createAutomatedFlow,
    getMessagingInsights,
    getConversationStats,
    getMessage,
    updateMessageStatus,
    deleteMessage,
    archiveConversation,
    getConversationAnalytics,
    bulkMarkConversationsRead,
    searchMessages,
    handleWebhook,
  };
};

// ====================== INSTAGRAM COMMENTS HOOKS ================

export const useInstagramComments = () => {
  const dispatch = useAppDispatch();
  const commentsState = useAppSelector((state) => state.instagramComments);

  const getMediaComments = (userId: string, mediaId: string, filters?: InstagramCommentFilters, limit?: number, offset?: number, cursor?: string) => {
    return dispatch(getInstagramMediaComments({ userId, mediaId, filters, limit, offset, cursor }));
  };

  const getComment = (userId: string, commentId: string) => {
    return dispatch(getInstagramComment({ userId, commentId }));
  };

  const getCommentReplies = (userId: string, commentId: string, limit?: number, offset?: number) => {
    return dispatch(getInstagramCommentReplies({ userId, commentId, limit, offset }));
  };

  const replyToComment = (userId: string, commentId: string, payload: InstagramCommentReplyPayload) => {
    return dispatch(replyToInstagramComment({ userId, commentId, payload }));
  };

  const sendPrivateReply = (userId: string, commentId: string, payload: InstagramPrivateReplyPayload) => {
    return dispatch(sendInstagramPrivateReply({ userId, commentId, payload }));
  };

  const hideComment = (userId: string, commentId: string) => {
    return dispatch(hideInstagramComment({ userId, commentId }));
  };

  const unhideComment = (userId: string, commentId: string) => {
    return dispatch(unhideInstagramComment({ userId, commentId }));
  };

  const toggleCommentVisibility = (userId: string, commentId: string) => {
    return dispatch(toggleInstagramCommentVisibility({ userId, commentId }));
  };

  const deleteComment = (userId: string, commentId: string) => {
    return dispatch(deleteInstagramComment({ userId, commentId }));
  };

  const enableMediaComments = (userId: string, mediaId: string) => {
    return dispatch(enableInstagramMediaComments({ userId, mediaId }));
  };

  const disableMediaComments = (userId: string, mediaId: string) => {
    return dispatch(disableInstagramMediaComments({ userId, mediaId }));
  };

  const getCommentAnalytics = (userId: string, mediaId: string, period?: string, since?: string, until?: string) => {
    return dispatch(getInstagramCommentAnalytics({ userId, mediaId, period, since, until }));
  };

  const searchComments = (userId: string, mediaId: string, params: InstagramCommentSearchParams) => {
    return dispatch(searchInstagramComments({ userId, mediaId, params }));
  };

  const bulkModerateComments = (userId: string, payload: InstagramCommentBulkModeratePayload) => {
    return dispatch(bulkModerateInstagramComments({ userId, payload }));
  };

  const getModerationSummary = (userId: string, mediaId: string, period?: string) => {
    return dispatch(getInstagramModerationSummary({ userId, mediaId, period }));
  };

  const handleCommentWebhook = (webhookData: any) => {
    return dispatch(handleInstagramCommentWebhook(webhookData));
  };

  const getFilteredComments = (userId: string, mediaId: string, filters: InstagramCommentFilters, sortBy?: 'date' | 'likes' | 'replies', sortOrder?: 'asc' | 'desc', limit?: number, offset?: number) => {
    return dispatch(getFilteredInstagramComments({ userId, mediaId, filters, sortBy, sortOrder, limit, offset }));
  };

  const getCommentInsights = (userId: string, mediaId: string, metrics?: string[], period?: string) => {
    return dispatch(getInstagramCommentInsights({ userId, mediaId, metrics, period }));
  };

  return {
    // State
    ...commentsState,
    
    // Actions
    getMediaComments,
    getComment,
    getCommentReplies,
    replyToComment,
    sendPrivateReply,
    hideComment,
    unhideComment,
    toggleCommentVisibility,
    deleteComment,
    enableMediaComments,
    disableMediaComments,
    getCommentAnalytics,
    searchComments,
    bulkModerateComments,
    getModerationSummary,
    handleCommentWebhook,
    getFilteredComments,
    getCommentInsights,
  };
};

// ====================== INSTAGRAM USERS HOOKS ===================

export const useInstagramUsers = () => {
  const dispatch = useAppDispatch();
  const usersState = useAppSelector((state) => state.instagramUsers);

  const getUser = (userId: string) => {
    return dispatch(getInstagramUser({ userId }));
  };

  const updateUser = (userId: string, payload: InstagramUserUpdatePayload) => {
    return dispatch(updateInstagramUser({ userId, payload }));
  };

  const deleteUser = (userId: string) => {
    return dispatch(deleteInstagramUser({ userId }));
  };

  const getUserStats = (userId: string, period?: string) => {
    return dispatch(getInstagramUserStats({ userId, period }));
  };

  const getUserActivity = (userId: string, period?: string, limit?: number, offset?: number) => {
    return dispatch(getInstagramUserActivity({ userId, period, limit, offset }));
  };

  const getUserInsights = (userId: string, period?: string, since?: string, until?: string, metrics?: string[]) => {
    return dispatch(getInstagramUserInsights({ userId, period, since, until, metrics }));
  };

  const getMediaInsights = (userId: string, mediaId: string, period?: string, since?: string, until?: string, metrics?: string[]) => {
    return dispatch(getInstagramMediaInsights({ userId, mediaId, period, since, until, metrics }));
  };

  const getFollowers = (userId: string, limit?: number, offset?: number, cursor?: string) => {
    return dispatch(getInstagramFollowers({ userId, limit, offset, cursor }));
  };

  const deactivateUser = (userId: string) => {
    return dispatch(deactivateInstagramUser({ userId }));
  };

  const exportUserData = (userId: string, format?: 'json' | 'csv' | 'pdf') => {
    return dispatch(exportInstagramUserData({ userId, format }));
  };

  const getUserAnalytics = (userId: string, period?: string, since?: string, until?: string, metrics?: string[]) => {
    return dispatch(getInstagramUserAnalytics({ userId, period, since, until, metrics }));
  };

  const getUserDashboard = (userId: string, period?: string) => {
    return dispatch(getInstagramUserDashboard({ userId, period }));
  };

  const searchUsers = (query: string, limit?: number, offset?: number) => {
    return dispatch(searchInstagramUsers({ query, limit, offset }));
  };

  const getUserDetails = (userId: string) => {
    return dispatch(getInstagramUserDetails({ userId }));
  };

  return {
    // State
    ...usersState,
    
    // Actions
    getUser,
    updateUser,
    deleteUser,
    getUserStats,
    getUserActivity,
    getUserInsights,
    getMediaInsights,
    getFollowers,
    deactivateUser,
    exportUserData,
    getUserAnalytics,
    getUserDashboard,
    searchUsers,
    getUserDetails,
  };
};

// ====================== COMBINED INSTAGRAM HOOK =================

export const useInstagram = () => {
  const auth = useInstagramAuth();
  const posts = useInstagramPosts();
  const messaging = useInstagramMessaging();
  const comments = useInstagramComments();
  const users = useInstagramUsers();

  return {
    auth,
    posts,
    messaging,
    comments,
    users,
  };
};
