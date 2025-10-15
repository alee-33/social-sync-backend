// ====================== SOCIAL MEDIA HOOKS ======================

// Import Facebook hooks
import {
  useFacebookAuth as useFacebookAuthHook,
  useFacebookPosts as useFacebookPostsHook,
  useFacebookComments as useFacebookCommentsHook,
  useFacebookUsers as useFacebookUsersHook,
  useFacebook as useFacebookHook,
} from './facebook/facebook.hooks';

// Import Instagram hooks
import {
  useInstagramAuth as useInstagramAuthHook,
  useInstagramPosts as useInstagramPostsHook,
  useInstagramMessaging as useInstagramMessagingHook,
  useInstagramComments as useInstagramCommentsHook,
  useInstagramUsers as useInstagramUsersHook,
  useInstagram as useInstagramHook,
} from './instagram/instagram.hooks';

// ====================== FACEBOOK HOOKS ==========================

/**
 * Facebook Authentication Hook
 * Provides access to Facebook authentication state and actions
 */
export const useFacebookAuth = () => {
  return useFacebookAuthHook();
};

/**
 * Facebook Posts Hook
 * Provides access to Facebook posts state and actions
 */
export const useFacebookPosts = () => {
  return useFacebookPostsHook();
};

/**
 * Facebook Comments Hook
 * Provides access to Facebook comments state and actions
 */
export const useFacebookComments = () => {
  return useFacebookCommentsHook();
};

/**
 * Facebook Users Hook
 * Provides access to Facebook users state and actions
 */
export const useFacebookUsers = () => {
  return useFacebookUsersHook();
};

/**
 * Combined Facebook Hook
 * Provides access to all Facebook functionality
 */
export const useFacebook = () => {
  return useFacebookHook();
};

// ====================== INSTAGRAM HOOKS =========================

/**
 * Instagram Authentication Hook
 * Provides access to Instagram authentication state and actions
 */
export const useInstagramAuth = () => {
  return useInstagramAuthHook();
};

/**
 * Instagram Posts Hook
 * Provides access to Instagram posts/media state and actions
 */
export const useInstagramPosts = () => {
  return useInstagramPostsHook();
};

/**
 * Instagram Messaging Hook
 * Provides access to Instagram messaging state and actions
 */
export const useInstagramMessaging = () => {
  return useInstagramMessagingHook();
};

/**
 * Instagram Comments Hook
 * Provides access to Instagram comments state and actions
 */
export const useInstagramComments = () => {
  return useInstagramCommentsHook();
};

/**
 * Instagram Users Hook
 * Provides access to Instagram users state and actions
 */
export const useInstagramUsers = () => {
  return useInstagramUsersHook();
};

/**
 * Combined Instagram Hook
 * Provides access to all Instagram functionality
 */
export const useInstagram = () => {
  return useInstagramHook();
};

// ====================== COMBINED SOCIAL MEDIA HOOKS =============

/**
 * Combined Social Media Hook
 * Provides access to both Facebook and Instagram functionality
 */
export const useSocialMedia = () => {
  const facebook = useFacebook();
  const instagram = useInstagram();

  return {
    facebook,
    instagram,
    
    // Combined state
    isAnyConnected: facebook.auth.isAuthenticated || instagram.auth.isAuthenticated,
    connectedPlatforms: {
      facebook: facebook.auth.isAuthenticated,
      instagram: instagram.auth.isAuthenticated,
    },
    
    // Combined loading states
    loading: {
      facebook: facebook.auth.loading || facebook.posts.loading.posts || facebook.comments.loading.comments || facebook.users.loading.users,
      instagram: instagram.auth.loading || instagram.posts.loading.posts || instagram.messaging.loading.messaging || instagram.comments.loading.comments || instagram.users.loading.users,
      any: (facebook.auth.loading || facebook.posts.loading.posts || facebook.comments.loading.comments || facebook.users.loading.users) ||
           (instagram.auth.loading || instagram.posts.loading.posts || instagram.messaging.loading.messaging || instagram.comments.loading.comments || instagram.users.loading.users),
    },
    
    // Combined error states
    errors: {
      facebook: facebook.auth.error || facebook.posts.error || facebook.comments.error || facebook.users.error,
      instagram: instagram.auth.error || instagram.posts.error || instagram.messaging.error || instagram.comments.error || instagram.users.error,
      any: (facebook.auth.error || facebook.posts.error || facebook.comments.error || facebook.users.error) ||
           (instagram.auth.error || instagram.posts.error || instagram.messaging.error || instagram.comments.error || instagram.users.error),
    },
  };
};

// ====================== PLATFORM-SPECIFIC HOOKS ================

/**
 * Facebook Platform Hook
 * Provides Facebook-specific functionality with platform context
 */
export const useFacebookPlatform = () => {
  const facebook = useFacebook();
  
  return {
    ...facebook,
    platform: 'facebook' as const,
    platformName: 'Facebook',
    platformIcon: '📘',
    isConnected: facebook.auth.isAuthenticated,
    connectionStatus: facebook.auth.isAuthenticated ? 'connected' : 'disconnected',
    userInfo: facebook.auth.isAuthenticated ? {
      userId: facebook.auth.userId,
      pageId: facebook.auth.pageId,
      pageName: facebook.auth.pageName,
      connectedAt: facebook.auth.connectedAt,
    } : null,
  };
};

/**
 * Instagram Platform Hook
 * Provides Instagram-specific functionality with platform context
 */
export const useInstagramPlatform = () => {
  const instagram = useInstagram();
  
  return {
    ...instagram,
    platform: 'instagram' as const,
    platformName: 'Instagram',
    platformIcon: '📷',
    isConnected: instagram.auth.isAuthenticated,
    connectionStatus: instagram.auth.isAuthenticated ? 'connected' : 'disconnected',
    userInfo: instagram.auth.isAuthenticated ? {
      userId: instagram.auth.userId,
      username: instagram.auth.username,
      name: instagram.auth.name,
      authType: instagram.auth.authType,
      connectedAt: instagram.auth.connectedAt,
    } : null,
  };
};

// ====================== CONTENT MANAGEMENT HOOKS ================

/**
 * Content Management Hook
 * Provides unified content management across platforms
 */
export const useContentManagement = () => {
  const facebook = useFacebook();
  const instagram = useInstagram();
  
  return {
    // Create content across platforms
    createPost: {
      facebook: facebook.posts.createPost,
      instagram: instagram.posts.publishImagePost,
    },
    
    // Get content across platforms
    getPosts: {
      facebook: facebook.posts.getUserPosts,
      instagram: instagram.posts.getUserMedia,
    },
    
    // Combined content stats
    contentStats: {
      facebook: {
        totalPosts: facebook.posts.totalCount,
        lastFetch: facebook.posts.lastFetch,
      },
      instagram: {
        totalMedia: instagram.posts.totalCount,
        lastFetch: instagram.posts.lastFetch,
      },
    },
  };
};

// ====================== ENGAGEMENT HOOKS ========================

/**
 * Engagement Management Hook
 * Provides unified engagement management across platforms
 */
export const useEngagementManagement = () => {
  const facebook = useFacebook();
  const instagram = useInstagram();
  
  return {
    // Comments management
    comments: {
      facebook: {
        getComments: facebook.comments.getPostComments,
        createComment: facebook.comments.createComment,
        replyToComment: facebook.comments.replyToComment,
        likeComment: facebook.comments.likeComment,
        deleteComment: facebook.comments.deleteComment,
      },
      instagram: {
        getComments: instagram.comments.getMediaComments,
        replyToComment: instagram.comments.replyToComment,
        hideComment: instagram.comments.hideComment,
        deleteComment: instagram.comments.deleteComment,
        bulkModerate: instagram.comments.bulkModerateComments,
      },
    },
    
    // Messaging (Instagram only)
    messaging: {
      instagram: {
        sendMessage: instagram.messaging.sendTextMessage,
        getConversations: instagram.messaging.getConversations,
        markAsRead: instagram.messaging.markConversationAsRead,
      },
    },
    
    // Combined engagement stats
    engagementStats: {
      facebook: {
        totalComments: facebook.comments.totalCount,
        lastFetch: facebook.comments.lastFetch,
      },
      instagram: {
        totalComments: instagram.comments.totalCount,
        totalConversations: instagram.messaging.conversations.length,
        lastFetch: instagram.comments.lastFetch,
      },
    },
  };
};

// ====================== ANALYTICS HOOKS =========================

/**
 * Analytics Hook
 * Provides unified analytics across platforms
 */
export const useAnalytics = () => {
  const facebook = useFacebook();
  const instagram = useInstagram();
  
  return {
    // User analytics
    userAnalytics: {
      facebook: {
        getUserStats: facebook.users.getUserStats,
        getUserActivity: facebook.users.getUserActivity,
        exportData: facebook.users.exportUserData,
      },
      instagram: {
        getUserStats: instagram.users.getUserStats,
        getUserInsights: instagram.users.getUserInsights,
        getUserActivity: instagram.users.getUserActivity,
        exportData: instagram.users.exportUserData,
      },
    },
    
    // Content analytics
    contentAnalytics: {
      facebook: {
        getPostAnalytics: facebook.posts.getPostAnalytics,
        getPostInsights: facebook.posts.getPostInsights,
      },
      instagram: {
        getMediaAnalytics: instagram.posts.getMediaAnalytics,
        getMediaInsights: instagram.posts.getMediaInsights,
      },
    },
    
    // Engagement analytics
    engagementAnalytics: {
      facebook: {
        getCommentAnalytics: facebook.comments.getCommentAnalytics,
        getCommentInsights: facebook.comments.getCommentInsights,
      },
      instagram: {
        getCommentAnalytics: instagram.comments.getCommentAnalytics,
        getCommentInsights: instagram.comments.getCommentInsights,
        getMessagingInsights: instagram.messaging.getMessagingInsights,
      },
    },
  };
};

// ====================== AUTHENTICATION HOOKS ====================

/**
 * Authentication Management Hook
 * Provides unified authentication across platforms
 */
export const useAuthentication = () => {
  const facebook = useFacebook();
  const instagram = useInstagram();
  
  return {
    // Platform authentication
    platforms: {
      facebook: {
        initAuth: facebook.auth.initAuth,
        getAuthStatus: facebook.auth.getAuthStatus,
        refreshTokens: facebook.auth.refreshTokens,
        disconnect: facebook.auth.disconnect,
        isAuthenticated: facebook.auth.isAuthenticated,
        loading: facebook.auth.loading,
        error: facebook.auth.error,
      },
      instagram: {
        initAuth: instagram.auth.initAuth,
        initBusinessAuth: instagram.auth.initBusinessAuth,
        getAuthStatus: instagram.auth.getAuthStatus,
        refreshTokens: instagram.auth.refreshTokens,
        disconnect: instagram.auth.disconnect,
        isAuthenticated: instagram.auth.isAuthenticated,
        loading: instagram.auth.loading,
        error: instagram.auth.error,
      },
    },
    
    // Combined authentication state
    combined: {
      isAnyAuthenticated: facebook.auth.isAuthenticated || instagram.auth.isAuthenticated,
      isAllAuthenticated: facebook.auth.isAuthenticated && instagram.auth.isAuthenticated,
      loading: facebook.auth.loading || instagram.auth.loading,
      error: facebook.auth.error || instagram.auth.error,
    },
    
    // Authentication actions
    actions: {
      connectAll: async (userId: string) => {
        const results = await Promise.allSettled([
          facebook.auth.initAuth(userId),
          instagram.auth.initAuth(userId),
        ]);
        return results;
      },
      
      disconnectAll: async (userId: string) => {
        const results = await Promise.allSettled([
          facebook.auth.disconnect(userId),
          instagram.auth.disconnect(userId),
        ]);
        return results;
      },
      
      refreshAllTokens: async (userId: string) => {
        const results = await Promise.allSettled([
          facebook.auth.refreshTokens(userId),
          instagram.auth.refreshTokens(userId),
        ]);
        return results;
      },
    },
  };
};

// ====================== UTILITY HOOKS ===========================

/**
 * Social Media Status Hook
 * Provides overall status of social media connections
 */
export const useSocialMediaStatus = () => {
  const facebook = useFacebook();
  const instagram = useInstagram();
  
  return {
    platforms: {
      facebook: {
        connected: facebook.auth.isAuthenticated,
        loading: facebook.auth.loading,
        error: facebook.auth.error,
        userInfo: facebook.auth.isAuthenticated ? {
          pageName: facebook.auth.pageName,
          pageId: facebook.auth.pageId,
        } : null,
      },
      instagram: {
        connected: instagram.auth.isAuthenticated,
        loading: instagram.auth.loading,
        error: instagram.auth.error,
        userInfo: instagram.auth.isAuthenticated ? {
          username: instagram.auth.username,
          name: instagram.auth.name,
          authType: instagram.auth.authType,
        } : null,
      },
    },
    
    summary: {
      totalConnected: (facebook.auth.isAuthenticated ? 1 : 0) + (instagram.auth.isAuthenticated ? 1 : 0),
      totalPlatforms: 2,
      anyLoading: facebook.auth.loading || instagram.auth.loading,
      anyError: !!facebook.auth.error || !!instagram.auth.error,
    },
  };
};

/**
 * Social Media Health Hook
 * Provides health status of social media integrations
 */
export const useSocialMediaHealth = () => {
  const facebook = useFacebook();
  const instagram = useInstagram();
  
  return {
    platforms: {
      facebook: {
        status: facebook.auth.isAuthenticated ? 'connected' : 'disconnected',
        lastActivity: facebook.posts.lastFetch || facebook.comments.lastFetch || facebook.users.lastFetch,
        errorCount: facebook.auth.error ? 1 : 0,
      },
      instagram: {
        status: instagram.auth.isAuthenticated ? 'connected' : 'disconnected',
        lastActivity: instagram.posts.lastFetch || instagram.messaging.lastFetch || instagram.comments.lastFetch || instagram.users.lastFetch,
        errorCount: instagram.auth.error ? 1 : 0,
      },
    },
    
    overall: {
      status: (facebook.auth.isAuthenticated || instagram.auth.isAuthenticated) ? 'healthy' : 'disconnected',
      lastActivity: Math.max(
        new Date(facebook.posts.lastFetch || 0).getTime(),
        new Date(facebook.comments.lastFetch || 0).getTime(),
        new Date(facebook.users.lastFetch || 0).getTime(),
        new Date(instagram.posts.lastFetch || 0).getTime(),
        new Date(instagram.messaging.lastFetch || 0).getTime(),
        new Date(instagram.comments.lastFetch || 0).getTime(),
        new Date(instagram.users.lastFetch || 0).getTime(),
      ),
      totalErrors: (facebook.auth.error ? 1 : 0) + (instagram.auth.error ? 1 : 0),
    },
  };
};
