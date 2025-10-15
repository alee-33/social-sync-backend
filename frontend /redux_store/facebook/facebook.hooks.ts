import { useAppDispatch, useAppSelector } from '../hooks';
import {
  // Auth Actions
  initFacebookAuth,
  handleFacebookCallback,
  createManualFacebookUser,
  getFacebookAuthStatus,
  refreshFacebookTokens,
  checkFacebookAuth,
  disconnectFacebook,
  getFacebookPageDetails,
  getFacebookUserDetails,
  
  // Posts Actions
  createFacebookPost,
  createCustomFacebookPost,
  getUserFacebookPosts,
  getFacebookPost,
  updateFacebookPost,
  deleteFacebookPost,
  generateFacebookPostContent,
  scheduleFacebookPost,
  getFilteredFacebookPosts,
  getFacebookPostAnalytics,
  bulkDeleteFacebookPosts,
  getFacebookPostInsights,
  
  // Comments Actions
  getPostFacebookComments,
  createFacebookComment,
  generateFacebookComment,
  getFacebookComment,
  deleteFacebookComment,
  replyToFacebookComment,
  likeFacebookComment,
  unlikeFacebookComment,
  generateFacebookCommentContent,
  getFilteredFacebookComments,
  searchFacebookComments,
  bulkDeleteFacebookComments,
  getFacebookCommentAnalytics,
  getFacebookCommentInsights,
  
  // Users Actions
  getFacebookUser,
  updateFacebookUser,
  deleteFacebookUser,
  getFacebookUserStats,
  getFacebookUserActivity,
  deactivateFacebookUser,
  exportFacebookUserData,
  getFacebookUserAnalytics,
  getFacebookUserInsights,
  getFacebookUserDashboard,
  searchFacebookUsers,
} from './facebookAuth.thunk';
import {
  FacebookPostCreatePayload,
  FacebookPostUpdatePayload,
  FacebookPostGeneratePayload,
  FacebookCommentCreatePayload,
  FacebookCommentReplyPayload,
  FacebookCommentGeneratePayload,
  FacebookUserUpdatePayload,
  FacebookPostFilters,
  FacebookCommentFilters,
} from '../../lib/types/facebook.types';

// ====================== FACEBOOK AUTH HOOKS ====================

export const useFacebookAuth = () => {
  const dispatch = useAppDispatch();
  const authState = useAppSelector((state) => state.facebookAuth);

  const initAuth = (userId?: string) => {
    return dispatch(initFacebookAuth({ userId }));
  };

  const handleCallback = (code: string, state?: string) => {
    return dispatch(handleFacebookCallback({ code, state }));
  };

  const createManualUser = (payload: { userId: string; pageAccessToken: string; pageId: string }) => {
    return dispatch(createManualFacebookUser(payload));
  };

  const getAuthStatus = (userId: string) => {
    return dispatch(getFacebookAuthStatus({ userId }));
  };

  const refreshTokens = (userId: string) => {
    return dispatch(refreshFacebookTokens({ userId }));
  };

  const checkAuth = (userId: string) => {
    return dispatch(checkFacebookAuth({ userId }));
  };

  const disconnect = (userId: string) => {
    return dispatch(disconnectFacebook({ userId }));
  };

  const getPageDetails = () => {
    return dispatch(getFacebookPageDetails());
  };

  const getUserDetails = () => {
    return dispatch(getFacebookUserDetails());
  };

  return {
    // State
    ...authState,
    
    // Actions
    initAuth,
    handleCallback,
    createManualUser,
    getAuthStatus,
    refreshTokens,
    checkAuth,
    disconnect,
    getPageDetails,
    getUserDetails,
  };
};

// ====================== FACEBOOK POSTS HOOKS ===================

export const useFacebookPosts = () => {
  const dispatch = useAppDispatch();
  const postsState = useAppSelector((state) => state.facebookPosts);

  const createPost = (userId: string, payload: FacebookPostCreatePayload) => {
    return dispatch(createFacebookPost({ userId, payload }));
  };

  const createCustomPost = (userId: string, payload: FacebookPostCreatePayload) => {
    return dispatch(createCustomFacebookPost({ userId, payload }));
  };

  const getUserPosts = (userId: string, filters?: FacebookPostFilters, limit?: number, offset?: number, cursor?: string) => {
    return dispatch(getUserFacebookPosts({ userId, filters, limit, offset, cursor }));
  };

  const getPost = (userId: string, postId: string) => {
    return dispatch(getFacebookPost({ userId, postId }));
  };

  const updatePost = (userId: string, postId: string, payload: FacebookPostUpdatePayload) => {
    return dispatch(updateFacebookPost({ userId, postId, payload }));
  };

  const deletePost = (userId: string, postId: string) => {
    return dispatch(deleteFacebookPost({ userId, postId }));
  };

  const generateContent = (payload: FacebookPostGeneratePayload) => {
    return dispatch(generateFacebookPostContent(payload));
  };

  const schedulePost = (userId: string, payload: FacebookPostCreatePayload & { scheduledAt: string }) => {
    return dispatch(scheduleFacebookPost({ userId, payload }));
  };

  const getFilteredPosts = (userId: string, filters: FacebookPostFilters, sortBy?: 'date' | 'engagement' | 'likes' | 'comments' | 'shares', sortOrder?: 'asc' | 'desc', limit?: number, offset?: number) => {
    return dispatch(getFilteredFacebookPosts({ userId, filters, sortBy, sortOrder, limit, offset }));
  };

  const getPostAnalytics = (userId: string, postId: string, period?: string) => {
    return dispatch(getFacebookPostAnalytics({ userId, postId, period }));
  };

  const bulkDeletePosts = (userId: string, postIds: string[]) => {
    return dispatch(bulkDeleteFacebookPosts({ userId, postIds }));
  };

  const getPostInsights = (userId: string, postId: string, metrics?: string[]) => {
    return dispatch(getFacebookPostInsights({ userId, postId, metrics }));
  };

  return {
    // State
    ...postsState,
    
    // Actions
    createPost,
    createCustomPost,
    getUserPosts,
    getPost,
    updatePost,
    deletePost,
    generateContent,
    schedulePost,
    getFilteredPosts,
    getPostAnalytics,
    bulkDeletePosts,
    getPostInsights,
  };
};

// ====================== FACEBOOK COMMENTS HOOKS ================

export const useFacebookComments = () => {
  const dispatch = useAppDispatch();
  const commentsState = useAppSelector((state) => state.facebookComments);

  const getPostComments = (userId: string, postId: string, filters?: FacebookCommentFilters, limit?: number, offset?: number, cursor?: string) => {
    return dispatch(getPostFacebookComments({ userId, postId, filters, limit, offset, cursor }));
  };

  const createComment = (userId: string, postId: string, payload: FacebookCommentCreatePayload) => {
    return dispatch(createFacebookComment({ userId, postId, payload }));
  };

  const generateComment = (userId: string, postId: string, payload: FacebookCommentGeneratePayload) => {
    return dispatch(generateFacebookComment({ userId, postId, payload }));
  };

  const getComment = (userId: string, commentId: string) => {
    return dispatch(getFacebookComment({ userId, commentId }));
  };

  const deleteComment = (userId: string, commentId: string) => {
    return dispatch(deleteFacebookComment({ userId, commentId }));
  };

  const replyToComment = (userId: string, commentId: string, payload: FacebookCommentReplyPayload) => {
    return dispatch(replyToFacebookComment({ userId, commentId, payload }));
  };

  const likeComment = (userId: string, commentId: string) => {
    return dispatch(likeFacebookComment({ userId, commentId }));
  };

  const unlikeComment = (userId: string, commentId: string) => {
    return dispatch(unlikeFacebookComment({ userId, commentId }));
  };

  const generateCommentContent = (payload: FacebookCommentGeneratePayload) => {
    return dispatch(generateFacebookCommentContent(payload));
  };

  const getFilteredComments = (userId: string, postId: string, filters: FacebookCommentFilters, sortBy?: 'date' | 'likes' | 'replies', sortOrder?: 'asc' | 'desc', limit?: number, offset?: number) => {
    return dispatch(getFilteredFacebookComments({ userId, postId, filters, sortBy, sortOrder, limit, offset }));
  };

  const searchComments = (userId: string, postId: string, query: string, limit?: number, offset?: number) => {
    return dispatch(searchFacebookComments({ userId, postId, query, limit, offset }));
  };

  const bulkDeleteComments = (userId: string, commentIds: string[]) => {
    return dispatch(bulkDeleteFacebookComments({ userId, commentIds }));
  };

  const getCommentAnalytics = (userId: string, postId: string, period?: string) => {
    return dispatch(getFacebookCommentAnalytics({ userId, postId, period }));
  };

  const getCommentInsights = (userId: string, postId: string, metrics?: string[]) => {
    return dispatch(getFacebookCommentInsights({ userId, postId, metrics }));
  };

  return {
    // State
    ...commentsState,
    
    // Actions
    getPostComments,
    createComment,
    generateComment,
    getComment,
    deleteComment,
    replyToComment,
    likeComment,
    unlikeComment,
    generateCommentContent,
    getFilteredComments,
    searchComments,
    bulkDeleteComments,
    getCommentAnalytics,
    getCommentInsights,
  };
};

// ====================== FACEBOOK USERS HOOKS ===================

export const useFacebookUsers = () => {
  const dispatch = useAppDispatch();
  const usersState = useAppSelector((state) => state.facebookUsers);

  const getUser = (userId: string) => {
    return dispatch(getFacebookUser({ userId }));
  };

  const updateUser = (userId: string, payload: FacebookUserUpdatePayload) => {
    return dispatch(updateFacebookUser({ userId, payload }));
  };

  const deleteUser = (userId: string) => {
    return dispatch(deleteFacebookUser({ userId }));
  };

  const getUserStats = (userId: string, period?: string) => {
    return dispatch(getFacebookUserStats({ userId, period }));
  };

  const getUserActivity = (userId: string, period?: string, limit?: number, offset?: number) => {
    return dispatch(getFacebookUserActivity({ userId, period, limit, offset }));
  };

  const deactivateUser = (userId: string) => {
    return dispatch(deactivateFacebookUser({ userId }));
  };

  const exportUserData = (userId: string, format?: 'json' | 'csv' | 'pdf') => {
    return dispatch(exportFacebookUserData({ userId, format }));
  };

  const getUserAnalytics = (userId: string, period?: string, metrics?: string[]) => {
    return dispatch(getFacebookUserAnalytics({ userId, period, metrics }));
  };

  const getUserInsights = (userId: string, period?: string, metrics?: string[]) => {
    return dispatch(getFacebookUserInsights({ userId, period, metrics }));
  };

  const getUserDashboard = (userId: string, period?: string) => {
    return dispatch(getFacebookUserDashboard({ userId, period }));
  };

  const searchUsers = (query: string, limit?: number, offset?: number) => {
    return dispatch(searchFacebookUsers({ query, limit, offset }));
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
    deactivateUser,
    exportUserData,
    getUserAnalytics,
    getUserInsights,
    getUserDashboard,
    searchUsers,
  };
};

// ====================== COMBINED FACEBOOK HOOK =================

export const useFacebook = () => {
  const auth = useFacebookAuth();
  const posts = useFacebookPosts();
  const comments = useFacebookComments();
  const users = useFacebookUsers();

  return {
    auth,
    posts,
    comments,
    users,
  };
};
