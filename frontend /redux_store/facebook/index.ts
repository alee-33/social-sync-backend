// ====================== FACEBOOK MODULE EXPORTS ================

// Slices
export { default as facebookAuthReducer } from './facebookAuth.slice';
export { default as facebookPostsReducer } from './facebookPosts.slice';
export { default as facebookCommentsReducer } from './facebookComments.slice';
export { default as facebookUsersReducer } from './facebookUsers.slice';

// Actions
export {
  clearFacebookError,
  resetFacebookAuth,
  setFacebookAuthData,
} from './facebookAuth.slice';

export {
  clearFacebookPostsError,
  clearGeneratedContent,
  setCurrentPost,
  setFilters,
  clearFilters,
  updatePostInList,
  removePostFromList,
  resetFacebookPosts,
} from './facebookPosts.slice';

export {
  clearFacebookCommentsError,
  clearGeneratedContent as clearGeneratedCommentContent,
  setCurrentComment,
  setCurrentPostId,
  setFilters as setCommentFilters,
  clearFilters as clearCommentFilters,
  updateCommentInList,
  removeCommentFromList,
  addReplyToComment,
  updateCommentLikes,
  resetFacebookComments,
} from './facebookComments.slice';

export {
  clearFacebookUsersError,
  setCurrentUser,
  updateUserInState,
  clearExportData,
  resetFacebookUsers,
} from './facebookUsers.slice';

// Thunks
export {
  initFacebookAuth,
  handleFacebookCallback,
  createManualFacebookUser,
  getFacebookAuthStatus,
  refreshFacebookTokens,
  checkFacebookAuth,
  disconnectFacebook,
  getFacebookPageDetails,
  getFacebookUserDetails,
} from './facebookAuth.thunk';

export {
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
} from './facebookPosts.thunk';

export {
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
} from './facebookComments.thunk';

export {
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
} from './facebookUsers.thunk';

// Hooks
export {
  useFacebookAuth,
  useFacebookPosts,
  useFacebookComments,
  useFacebookUsers,
  useFacebook,
} from './facebook.hooks';

// Types
export type {
  FacebookAuthState,
  FacebookAuthResponse,
  FacebookManualUserPayload,
  FacebookPost,
  FacebookPostCreatePayload,
  FacebookPostUpdatePayload,
  FacebookPostGeneratePayload,
  FacebookPostGenerateResponse,
  FacebookComment,
  FacebookCommentCreatePayload,
  FacebookCommentReplyPayload,
  FacebookCommentGeneratePayload,
  FacebookCommentGenerateResponse,
  FacebookUser,
  FacebookUserStats,
  FacebookUserActivity,
  FacebookUserUpdatePayload,
  FacebookPageDetails,
  FacebookUserDetails,
  FacebookApiResponse,
  FacebookPaginationResponse,
  FacebookError,
  FacebookLoadingState,
  FacebookPostFilters,
  FacebookCommentFilters,
  FacebookSearchParams,
  FacebookAnalytics,
  FacebookWebhookEvent,
  FacebookRateLimit,
  FacebookRateLimitInfo,
} from '../../lib/types/facebook.types';
