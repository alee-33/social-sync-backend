// ====================== AUTH ROUTES ============================
export const AUTH_API = {
  REGISTER: '/api/auth/register',
  LOGIN: '/api/auth/login',
  REFRESH: '/api/auth/refresh',
  LOGOUT: '/api/auth/logout',
};

// ====================== FACEBOOK API ROUTES ====================
export const FACEBOOK_API = {
  // Authentication Routes
  AUTH: {
    INIT: '/api/v1/facebook/auth',
    CALLBACK: '/api/v1/facebook/callback',
    MANUAL_CREATE: '/api/v1/facebook/manual-create',
    STATUS: (userId: string) => `/api/v1/facebook/auth/status/${userId}`,
    REFRESH: (userId: string) => `/api/v1/facebook/auth/refresh/${userId}`,
  },
  
  // Posts Routes
  POSTS: {
    CREATE: (userId: string) => `/api/v1/facebook/posts/${userId}`,
    CREATE_CUSTOM: (userId: string) => `/api/v1/facebook/posts/${userId}/custom`,
    GET_USER_POSTS: (userId: string) => `/api/v1/facebook/posts/${userId}`,
    GET_POST: (userId: string, postId: string) => `/api/v1/facebook/posts/${userId}/${postId}`,
    UPDATE: (userId: string, postId: string) => `/api/v1/facebook/posts/${userId}/${postId}`,
    DELETE: (userId: string, postId: string) => `/api/v1/facebook/posts/${userId}/${postId}`,
    GENERATE_CONTENT: '/api/v1/facebook/posts/generate/content',
    SCHEDULE: (userId: string) => `/api/v1/facebook/posts/${userId}/schedule`,
  },
  
  // Comments Routes
  COMMENTS: {
    GET_POST_COMMENTS: (userId: string, postId: string) => `/api/v1/facebook/comments/post/${userId}/${postId}`,
    CREATE: (userId: string, postId: string) => `/api/v1/facebook/comments/post/${userId}/${postId}`,
    GENERATE: (userId: string, postId: string) => `/api/v1/facebook/comments/post/${userId}/${postId}/generate`,
    GET_COMMENT: (userId: string, commentId: string) => `/api/v1/facebook/comments/${userId}/${commentId}`,
    DELETE: (userId: string, commentId: string) => `/api/v1/facebook/comments/${userId}/${commentId}`,
    REPLY: (userId: string, commentId: string) => `/api/v1/facebook/comments/${userId}/${commentId}/reply`,
    LIKE: (userId: string, commentId: string) => `/api/v1/facebook/comments/${userId}/${commentId}/like`,
    UNLIKE: (userId: string, commentId: string) => `/api/v1/facebook/comments/${userId}/${commentId}/like`,
    GENERATE_CONTENT: '/api/v1/facebook/comments/generate/content',
  },
  
  // Users Routes
  USERS: {
    FACEBOOK_DETAILS: '/api/v1/facebook/users/facebook-details',
    PAGE_DETAILS: '/api/v1/facebook/users/page-details',
    GET_USER: (userId: string) => `/api/v1/facebook/users/${userId}`,
    UPDATE_USER: (userId: string) => `/api/v1/facebook/users/${userId}`,
    DELETE_USER: (userId: string) => `/api/v1/facebook/users/${userId}`,
    GET_STATS: (userId: string) => `/api/v1/facebook/users/${userId}/stats`,
    GET_ACTIVITY: (userId: string) => `/api/v1/facebook/users/${userId}/activity`,
    DEACTIVATE: (userId: string) => `/api/v1/facebook/users/${userId}/deactivate`,
    EXPORT: (userId: string) => `/api/v1/facebook/users/${userId}/export`,
  },
  
  // Health Check
  HEALTH: '/api/v1/facebook/health',
};

// ====================== INSTAGRAM API ROUTES ===================
export const INSTAGRAM_API = {
  // Authentication Routes
  AUTH: {
    INIT: (userId?: string) => `/api/v1/instagram/auth/init${userId ? `/${userId}` : ''}`,
    CALLBACK: '/api/v1/instagram/auth/callback',
    BUSINESS_INIT: '/api/v1/instagram/auth/business/init',
    BUSINESS_CALLBACK: '/api/v1/instagram/auth/business/callback',
    STATUS: (userId: string) => `/api/v1/instagram/auth/status/${userId}`,
    REFRESH: (userId: string) => `/api/v1/instagram/auth/refresh/${userId}`,
    ACCOUNT: (userId: string) => `/api/v1/instagram/auth/account/${userId}`,
    DELETION: '/api/v1/instagram/auth/deletion',
    DELETION_STATUS: (id: string) => `/api/v1/instagram/auth/deletion/${id}`,
  },
  
  // Posts Routes
  POSTS: {
    CONTAINER: (userId: string) => `/api/v1/instagram/posts/${userId}/container`,
    CAROUSEL_CONTAINER: (userId: string) => `/api/v1/instagram/posts/${userId}/carousel-container`,
    CONTAINER_STATUS: (userId: string, containerId: string) => `/api/v1/instagram/posts/${userId}/container/${containerId}/status`,
    UPLOAD_VIDEO: (userId: string, containerId: string) => `/api/v1/instagram/posts/${userId}/container/${containerId}/upload-video`,
    PUBLISH: (userId: string, containerId: string) => `/api/v1/instagram/posts/${userId}/container/${containerId}/publish`,
    IMAGE: (userId: string) => `/api/v1/instagram/posts/${userId}/image`,
    VIDEO: (userId: string) => `/api/v1/instagram/posts/${userId}/video`,
    REELS: (userId: string) => `/api/v1/instagram/posts/${userId}/reels`,
    CAROUSEL: (userId: string) => `/api/v1/instagram/posts/${userId}/carousel`,
    BATCH: (userId: string) => `/api/v1/instagram/posts/${userId}/batch`,
    RATE_LIMIT: (userId: string) => `/api/v1/instagram/posts/${userId}/rate-limit`,
    MEDIA_DETAILS: (userId: string, mediaId: string) => `/api/v1/instagram/posts/${userId}/media/${mediaId}`,
    USER_MEDIA: (userId: string) => `/api/v1/instagram/posts/${userId}/media`,
  },
  
  // Messaging Routes
  MESSAGING: {
    SEND_TEXT: (userId: string) => `/api/v1/instagram/messages/${userId}/send/text`,
    SEND_MEDIA: (userId: string) => `/api/v1/instagram/messages/${userId}/send/media`,
    SEND_QUICK_REPLY: (userId: string) => `/api/v1/instagram/messages/${userId}/send/quick-reply`,
    SEND_ICE_BREAKER: (userId: string) => `/api/v1/instagram/messages/${userId}/send/ice-breaker`,
    SEND_BULK: (userId: string) => `/api/v1/instagram/messages/${userId}/send/bulk`,
    CONVERSATIONS: (userId: string) => `/api/v1/instagram/messages/${userId}/conversations`,
    CONVERSATION_MESSAGES: (userId: string, conversationId: string) => `/api/v1/instagram/messages/${userId}/conversations/${conversationId}/messages`,
    MARK_READ: (userId: string, conversationId: string) => `/api/v1/instagram/messages/${userId}/conversations/${conversationId}/read`,
    USER_PROFILE: (userId: string, igUserId: string) => `/api/v1/instagram/messages/${userId}/users/${igUserId}/profile`,
    ICE_BREAKERS_SETUP: (userId: string) => `/api/v1/instagram/messages/${userId}/ice-breakers/setup`,
    AUTOMATION_FLOWS: (userId: string) => `/api/v1/instagram/messages/${userId}/automation/flows`,
    INSIGHTS: (userId: string) => `/api/v1/instagram/messages/${userId}/insights`,
    STATS: (userId: string) => `/api/v1/instagram/messages/${userId}/stats`,
    GET_MESSAGE: (userId: string, messageId: string) => `/api/v1/instagram/messages/${userId}/message/${messageId}`,
    UPDATE_MESSAGE_STATUS: (userId: string, messageId: string) => `/api/v1/instagram/messages/${userId}/message/${messageId}/status`,
    DELETE_MESSAGE: (userId: string, messageId: string) => `/api/v1/instagram/messages/${userId}/message/${messageId}`,
    ARCHIVE_CONVERSATION: (userId: string, conversationId: string) => `/api/v1/instagram/messages/${userId}/conversations/${conversationId}/archive`,
    CONVERSATION_ANALYTICS: (userId: string, conversationId: string) => `/api/v1/instagram/messages/${userId}/conversations/${conversationId}/analytics`,
    BULK_READ: (userId: string) => `/api/v1/instagram/messages/${userId}/conversations/bulk-read`,
    SEARCH: (userId: string) => `/api/v1/instagram/messages/${userId}/search`,
    WEBHOOK: '/api/v1/instagram/webhook/messages',
  },
  
  // Comments Routes
  COMMENTS: {
    GET_MEDIA_COMMENTS: (userId: string, mediaId: string) => `/api/v1/instagram/comments/${userId}/media/${mediaId}/comments`,
    GET_COMMENT: (userId: string, commentId: string) => `/api/v1/instagram/comments/${userId}/comment/${commentId}`,
    GET_REPLIES: (userId: string, commentId: string) => `/api/v1/instagram/comments/${userId}/comment/${commentId}/replies`,
    REPLY: (userId: string, commentId: string) => `/api/v1/instagram/comments/${userId}/comment/${commentId}/reply`,
    PRIVATE_REPLY: (userId: string, commentId: string) => `/api/v1/instagram/comments/${userId}/comment/${commentId}/private-reply`,
    HIDE: (userId: string, commentId: string) => `/api/v1/instagram/comments/${userId}/comment/${commentId}/hide`,
    UNHIDE: (userId: string, commentId: string) => `/api/v1/instagram/comments/${userId}/comment/${commentId}/unhide`,
    TOGGLE_VISIBILITY: (userId: string, commentId: string) => `/api/v1/instagram/comments/${userId}/comment/${commentId}/toggle-visibility`,
    DELETE: (userId: string, commentId: string) => `/api/v1/instagram/comments/${userId}/comment/${commentId}`,
    ENABLE_MEDIA_COMMENTS: (userId: string, mediaId: string) => `/api/v1/instagram/comments/${userId}/media/${mediaId}/enable-comments`,
    DISABLE_MEDIA_COMMENTS: (userId: string, mediaId: string) => `/api/v1/instagram/comments/${userId}/media/${mediaId}/disable-comments`,
    ANALYTICS: (userId: string, mediaId: string) => `/api/v1/instagram/comments/${userId}/media/${mediaId}/analytics`,
    SEARCH: (userId: string, mediaId: string) => `/api/v1/instagram/comments/${userId}/media/${mediaId}/search`,
    BULK_MODERATE: (userId: string) => `/api/v1/instagram/comments/${userId}/bulk-moderate`,
    MODERATION_SUMMARY: (userId: string, mediaId: string) => `/api/v1/instagram/comments/${userId}/media/${mediaId}/moderation-summary`,
    WEBHOOK: '/api/v1/instagram/comments/webhook',
  },
  
  // Users Routes
  USERS: {
    INSTAGRAM_DETAILS: (userId: string) => `/api/v1/instagram/users/${userId}/instagram-details`,
    GET_USER: (userId: string) => `/api/v1/instagram/users/${userId}`,
    UPDATE_USER: (userId: string) => `/api/v1/instagram/users/${userId}`,
    DELETE_USER: (userId: string) => `/api/v1/instagram/users/${userId}`,
    GET_STATS: (userId: string) => `/api/v1/instagram/users/${userId}/stats`,
    GET_ACTIVITY: (userId: string) => `/api/v1/instagram/users/${userId}/activity`,
    GET_INSIGHTS: (userId: string) => `/api/v1/instagram/users/${userId}/insights`,
    MEDIA_INSIGHTS: (userId: string, mediaId: string) => `/api/v1/instagram/users/${userId}/media/${mediaId}/insights`,
    GET_FOLLOWERS: (userId: string) => `/api/v1/instagram/users/${userId}/followers`,
    DEACTIVATE: (userId: string) => `/api/v1/instagram/users/${userId}/deactivate`,
    EXPORT: (userId: string) => `/api/v1/instagram/users/${userId}/export`,
  },
  
  // Health Check
  HEALTH: '/api/v1/instagram/health',
  DOCS: '/api/v1/instagram/docs',
};

// ====================== SYSTEM ROUTES ==========================
export const SYSTEM_API = {
  HEALTH: '/api/health',
  PRIVACY: '/privacy',
  PRIVACY_POLICY: '/privacy-policy',
  TERMS: '/terms',
  TERMS_CONDITIONS: '/terms-conditions',
  DELETION: (id: string) => `/deletion/${id}`,
};

// ====================== LEGACY WEDDING ROUTES ==================
export const WEDDING_API = {
  BASE: '/api/weddings',
};

export const CATEGORY_API = {
  BASE: (weddingId: number | string) => `/api/wedding/${weddingId}/categories`,
  BY_ID: (weddingId: number | string, categoryId: number | string) =>
    `/api/wedding/${weddingId}/categories/${categoryId}`,
};

export const TASK_API = {
  BASE: '/api/wedding', // or whatever your base is
};

export const VENDOR_API = {
  BASE: '/api/wedding', // use same prefix as in router
};

export const COLLABORATOR_API = {
  BASE: "/api/weddings", // will be used with /:weddingId
};

export const PAYMENT_API = {
  BASE: (weddingId: number | string, vendorId: number | string) =>
    `/api/wedding/${weddingId}/vendor/${vendorId}/payments`,
  BY_ID: (weddingId: number | string, vendorId: number | string, paymentId: number | string) =>
    `/api/wedding/${weddingId}/vendor/${vendorId}/payments/${paymentId}`,
  SUMMARY: (weddingId: number | string, vendorId: number | string) =>
    `/api/wedding/${weddingId}/vendor/${vendorId}/payments/summary`,
  WEDDING_ALL: (weddingId: number | string) =>
    `/api/wedding/${weddingId}/payments`,
};
