// ====================== USAGE EXAMPLES =========================

import React from 'react';
import {
  // Individual platform hooks
  useFacebookAuth,
  useFacebookPosts,
  useFacebookComments,
  useFacebookUsers,
  useFacebook,
  
  useInstagramAuth,
  useInstagramPosts,
  useInstagramMessaging,
  useInstagramComments,
  useInstagramUsers,
  useInstagram,
  
  // Combined hooks
  useSocialMedia,
  useFacebookPlatform,
  useInstagramPlatform,
  useContentManagement,
  useEngagementManagement,
  useAnalytics,
  useAuthentication,
  useSocialMediaStatus,
  useSocialMediaHealth,
} from './hooks';

// ====================== INDIVIDUAL PLATFORM EXAMPLES ============

/**
 * Facebook Authentication Example
 */
export const FacebookAuthExample = () => {
  const { 
    isAuthenticated, 
    userId, 
    pageName, 
    loading, 
    error,
    initAuth, 
    getAuthStatus, 
    refreshTokens 
  } = useFacebookAuth();

  const handleConnect = () => {
    initAuth('user123');
  };

  const handleCheckStatus = () => {
    getAuthStatus('user123');
  };

  return (
    <div>
      <h3>Facebook Authentication</h3>
      {isAuthenticated ? (
        <div>
          <p>✅ Connected to Facebook Page: {pageName}</p>
          <p>User ID: {userId}</p>
          <button onClick={handleCheckStatus}>Check Status</button>
          <button onClick={() => refreshTokens('user123')}>Refresh Tokens</button>
        </div>
      ) : (
        <div>
          <button onClick={handleConnect} disabled={loading}>
            {loading ? 'Connecting...' : 'Connect Facebook'}
          </button>
          {error && <p style={{ color: 'red' }}>Error: {error}</p>}
        </div>
      )}
    </div>
  );
};

/**
 * Instagram Authentication Example
 */
export const InstagramAuthExample = () => {
  const { 
    isAuthenticated, 
    userId, 
    username, 
    authType,
    loading, 
    error,
    initAuth, 
    initBusinessAuth,
    getAuthStatus 
  } = useInstagramAuth();

  const handleTraditionalLogin = () => {
    initAuth('user123');
  };

  const handleBusinessLogin = () => {
    initBusinessAuth({
      redirect_uri: 'https://yourapp.com/callback',
      state: 'optional-state'
    });
  };

  return (
    <div>
      <h3>Instagram Authentication</h3>
      {isAuthenticated ? (
        <div>
          <p>✅ Connected to Instagram: @{username}</p>
          <p>Auth Type: {authType}</p>
          <p>User ID: {userId}</p>
        </div>
      ) : (
        <div>
          <button onClick={handleTraditionalLogin} disabled={loading}>
            {loading ? 'Connecting...' : 'Traditional Login'}
          </button>
          <button onClick={handleBusinessLogin} disabled={loading}>
            {loading ? 'Connecting...' : 'Business Login'}
          </button>
          {error && <p style={{ color: 'red' }}>Error: {error}</p>}
        </div>
      )}
    </div>
  );
};

/**
 * Facebook Posts Example
 */
export const FacebookPostsExample = () => {
  const { 
    posts, 
    totalCount, 
    loading, 
    error,
    createPost, 
    getUserPosts, 
    deletePost 
  } = useFacebookPosts();

  const handleCreatePost = async () => {
    await createPost('user123', {
      message: 'Hello from our app! 🚀',
      link: 'https://example.com',
      aiGenerated: true
    });
  };

  const handleGetPosts = () => {
    getUserPosts('user123');
  };

  return (
    <div>
      <h3>Facebook Posts ({totalCount})</h3>
      <div>
        <button onClick={handleCreatePost} disabled={loading}>
          {loading ? 'Creating...' : 'Create Post'}
        </button>
        <button onClick={handleGetPosts} disabled={loading}>
          {loading ? 'Loading...' : 'Load Posts'}
        </button>
      </div>
      
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      
      <div>
        {posts.map(post => (
          <div key={post.id} style={{ border: '1px solid #ccc', margin: '10px', padding: '10px' }}>
            <p><strong>Message:</strong> {post.message}</p>
            <p><strong>Likes:</strong> {post.like_count}</p>
            <p><strong>Comments:</strong> {post.comments_count}</p>
            <p><strong>Created:</strong> {new Date(post.created_time).toLocaleDateString()}</p>
            <button onClick={() => deletePost('user123', post.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Instagram Posts Example
 */
export const InstagramPostsExample = () => {
  const { 
    media, 
    totalCount, 
    loading, 
    error,
    publishImagePost, 
    publishVideoPost,
    publishCarouselPost,
    getUserMedia 
  } = useInstagramPosts();

  const handlePublishImage = async () => {
    await publishImagePost('user123', {
      image_url: 'https://example.com/image.jpg',
      caption: 'Beautiful sunset! 🌅 #nature #photography',
      media_type: 'IMAGE'
    });
  };

  const handlePublishCarousel = async () => {
    await publishCarouselPost('user123', {
      media_items: [
        { media_type: 'IMAGE', media_url: 'https://example.com/image1.jpg' },
        { media_type: 'IMAGE', media_url: 'https://example.com/image2.jpg' }
      ],
      caption: 'Carousel post with multiple images! 📸'
    });
  };

  const handleGetMedia = () => {
    getUserMedia('user123');
  };

  return (
    <div>
      <h3>Instagram Media ({totalCount})</h3>
      <div>
        <button onClick={handlePublishImage} disabled={loading.posts}>
          {loading.posts ? 'Publishing...' : 'Publish Image'}
        </button>
        <button onClick={handlePublishCarousel} disabled={loading.posts}>
          {loading.posts ? 'Publishing...' : 'Publish Carousel'}
        </button>
        <button onClick={handleGetMedia} disabled={loading.posts}>
          {loading.posts ? 'Loading...' : 'Load Media'}
        </button>
      </div>
      
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      
      <div>
        {media.map(mediaItem => (
          <div key={mediaItem.id} style={{ border: '1px solid #ccc', margin: '10px', padding: '10px' }}>
            <img src={mediaItem.media_url} alt={mediaItem.caption} style={{ maxWidth: '200px' }} />
            <p><strong>Caption:</strong> {mediaItem.caption}</p>
            <p><strong>Type:</strong> {mediaItem.media_type}</p>
            <p><strong>Likes:</strong> {mediaItem.like_count}</p>
            <p><strong>Comments:</strong> {mediaItem.comments_count}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Instagram Messaging Example
 */
export const InstagramMessagingExample = () => {
  const { 
    conversations, 
    messages,
    loading, 
    error,
    sendTextMessage,
    sendQuickReplyMessage,
    getConversations,
    markConversationAsRead
  } = useInstagramMessaging();

  const handleSendMessage = () => {
    sendTextMessage('user123', {
      recipient_id: 'ig_user_456',
      message_text: 'Hello! How can I help you today?'
    });
  };

  const handleSendQuickReply = () => {
    sendQuickReplyMessage('user123', {
      recipient_id: 'ig_user_456',
      message_text: 'Please choose an option:',
      quick_replies: [
        { content_type: 'text', title: 'Support', payload: 'support' },
        { content_type: 'text', title: 'Sales', payload: 'sales' },
        { content_type: 'text', title: 'General Info', payload: 'info' }
      ]
    });
  };

  const handleGetConversations = () => {
    getConversations('user123');
  };

  return (
    <div>
      <h3>Instagram Messaging</h3>
      <div>
        <button onClick={handleSendMessage} disabled={loading.messaging}>
          {loading.messaging ? 'Sending...' : 'Send Text Message'}
        </button>
        <button onClick={handleSendQuickReply} disabled={loading.messaging}>
          {loading.messaging ? 'Sending...' : 'Send Quick Reply'}
        </button>
        <button onClick={handleGetConversations} disabled={loading.messaging}>
          {loading.messaging ? 'Loading...' : 'Load Conversations'}
        </button>
      </div>
      
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      
      <div>
        <h4>Conversations ({conversations.length})</h4>
        {conversations.map(conv => (
          <div key={conv.id} style={{ border: '1px solid #ccc', margin: '10px', padding: '10px' }}>
            <p><strong>User:</strong> {conv.participants.data[0].username}</p>
            <p><strong>Unread:</strong> {conv.unread_count}</p>
            <p><strong>Last Update:</strong> {new Date(conv.updated_time).toLocaleDateString()}</p>
            <button onClick={() => markConversationAsRead('user123', conv.id)}>
              Mark as Read
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// ====================== COMBINED HOOKS EXAMPLES =================

/**
 * Combined Social Media Example
 */
export const CombinedSocialMediaExample = () => {
  const { 
    facebook, 
    instagram,
    isAnyConnected,
    connectedPlatforms,
    loading,
    errors 
  } = useSocialMedia();

  return (
    <div>
      <h3>Combined Social Media Dashboard</h3>
      
      <div style={{ display: 'flex', gap: '20px' }}>
        <div style={{ flex: 1 }}>
          <h4>Facebook Status</h4>
          <p>Connected: {connectedPlatforms.facebook ? '✅' : '❌'}</p>
          {facebook.auth.isAuthenticated && (
            <p>Page: {facebook.auth.pageName}</p>
          )}
          {loading.facebook && <p>Loading...</p>}
          {errors.facebook && <p style={{ color: 'red' }}>Error: {errors.facebook}</p>}
        </div>
        
        <div style={{ flex: 1 }}>
          <h4>Instagram Status</h4>
          <p>Connected: {connectedPlatforms.instagram ? '✅' : '❌'}</p>
          {instagram.auth.isAuthenticated && (
            <p>Username: @{instagram.auth.username}</p>
          )}
          {loading.instagram && <p>Loading...</p>}
          {errors.instagram && <p style={{ color: 'red' }}>Error: {errors.instagram}</p>}
        </div>
      </div>
      
      <div>
        <h4>Overall Status</h4>
        <p>Any Platform Connected: {isAnyConnected ? '✅' : '❌'}</p>
        <p>Any Loading: {loading.any ? '⏳' : '✅'}</p>
        <p>Any Errors: {errors.any ? '❌' : '✅'}</p>
      </div>
    </div>
  );
};

/**
 * Content Management Example
 */
export const ContentManagementExample = () => {
  const { 
    createPost, 
    getPosts, 
    contentStats 
  } = useContentManagement();

  const handleCreateFacebookPost = () => {
    createPost.facebook('user123', {
      message: 'Cross-platform post from our app! 🚀',
      aiGenerated: true
    });
  };

  const handleCreateInstagramPost = () => {
    createPost.instagram('user123', {
      image_url: 'https://example.com/image.jpg',
      caption: 'Cross-platform post from our app! 🚀 #socialmedia',
      media_type: 'IMAGE'
    });
  };

  const handleGetAllPosts = () => {
    getPosts.facebook('user123');
    getPosts.instagram('user123');
  };

  return (
    <div>
      <h3>Content Management</h3>
      
      <div>
        <button onClick={handleCreateFacebookPost}>Create Facebook Post</button>
        <button onClick={handleCreateInstagramPost}>Create Instagram Post</button>
        <button onClick={handleGetAllPosts}>Load All Posts</button>
      </div>
      
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        <div>
          <h4>Facebook Stats</h4>
          <p>Total Posts: {contentStats.facebook.totalPosts}</p>
          <p>Last Fetch: {contentStats.facebook.lastFetch ? new Date(contentStats.facebook.lastFetch).toLocaleDateString() : 'Never'}</p>
        </div>
        
        <div>
          <h4>Instagram Stats</h4>
          <p>Total Media: {contentStats.instagram.totalMedia}</p>
          <p>Last Fetch: {contentStats.instagram.lastFetch ? new Date(contentStats.instagram.lastFetch).toLocaleDateString() : 'Never'}</p>
        </div>
      </div>
    </div>
  );
};

/**
 * Engagement Management Example
 */
export const EngagementManagementExample = () => {
  const { 
    comments, 
    messaging,
    engagementStats 
  } = useEngagementManagement();

  const handleGetFacebookComments = () => {
    comments.facebook.getComments('user123', 'post_456');
  };

  const handleGetInstagramComments = () => {
    comments.instagram.getComments('user123', 'media_456');
  };

  const handleSendInstagramMessage = () => {
    messaging.instagram.sendMessage('user123', {
      recipient_id: 'ig_user_789',
      message_text: 'Thanks for your comment!'
    });
  };

  return (
    <div>
      <h3>Engagement Management</h3>
      
      <div>
        <button onClick={handleGetFacebookComments}>Get Facebook Comments</button>
        <button onClick={handleGetInstagramComments}>Get Instagram Comments</button>
        <button onClick={handleSendInstagramMessage}>Send Instagram Message</button>
      </div>
      
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        <div>
          <h4>Facebook Engagement</h4>
          <p>Total Comments: {engagementStats.facebook.totalComments}</p>
          <p>Last Fetch: {engagementStats.facebook.lastFetch ? new Date(engagementStats.facebook.lastFetch).toLocaleDateString() : 'Never'}</p>
        </div>
        
        <div>
          <h4>Instagram Engagement</h4>
          <p>Total Comments: {engagementStats.instagram.totalComments}</p>
          <p>Total Conversations: {engagementStats.instagram.totalConversations}</p>
          <p>Last Fetch: {engagementStats.instagram.lastFetch ? new Date(engagementStats.instagram.lastFetch).toLocaleDateString() : 'Never'}</p>
        </div>
      </div>
    </div>
  );
};

/**
 * Authentication Management Example
 */
export const AuthenticationManagementExample = () => {
  const { 
    platforms, 
    combined, 
    actions 
  } = useAuthentication();

  const handleConnectAll = async () => {
    const results = await actions.connectAll('user123');
    console.log('Connection results:', results);
  };

  const handleDisconnectAll = async () => {
    const results = await actions.disconnectAll('user123');
    console.log('Disconnection results:', results);
  };

  const handleRefreshAllTokens = async () => {
    const results = await actions.refreshAllTokens('user123');
    console.log('Token refresh results:', results);
  };

  return (
    <div>
      <h3>Authentication Management</h3>
      
      <div>
        <button onClick={handleConnectAll} disabled={combined.loading}>
          {combined.loading ? 'Connecting...' : 'Connect All Platforms'}
        </button>
        <button onClick={handleDisconnectAll} disabled={combined.loading}>
          {combined.loading ? 'Disconnecting...' : 'Disconnect All Platforms'}
        </button>
        <button onClick={handleRefreshAllTokens} disabled={combined.loading}>
          {combined.loading ? 'Refreshing...' : 'Refresh All Tokens'}
        </button>
      </div>
      
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        <div>
          <h4>Facebook Auth</h4>
          <p>Authenticated: {platforms.facebook.isAuthenticated ? '✅' : '❌'}</p>
          <p>Loading: {platforms.facebook.loading ? '⏳' : '✅'}</p>
          {platforms.facebook.error && <p style={{ color: 'red' }}>Error: {platforms.facebook.error}</p>}
        </div>
        
        <div>
          <h4>Instagram Auth</h4>
          <p>Authenticated: {platforms.instagram.isAuthenticated ? '✅' : '❌'}</p>
          <p>Loading: {platforms.instagram.loading ? '⏳' : '✅'}</p>
          {platforms.instagram.error && <p style={{ color: 'red' }}>Error: {platforms.instagram.error}</p>}
        </div>
      </div>
      
      <div>
        <h4>Combined Status</h4>
        <p>Any Authenticated: {combined.isAnyAuthenticated ? '✅' : '❌'}</p>
        <p>All Authenticated: {combined.isAllAuthenticated ? '✅' : '❌'}</p>
        <p>Loading: {combined.loading ? '⏳' : '✅'}</p>
        {combined.error && <p style={{ color: 'red' }}>Error: {combined.error}</p>}
      </div>
    </div>
  );
};

/**
 * Social Media Status Example
 */
export const SocialMediaStatusExample = () => {
  const { 
    platforms, 
    summary 
  } = useSocialMediaStatus();

  return (
    <div>
      <h3>Social Media Status</h3>
      
      <div style={{ display: 'flex', gap: '20px' }}>
        <div>
          <h4>Facebook</h4>
          <p>Connected: {platforms.facebook.connected ? '✅' : '❌'}</p>
          <p>Loading: {platforms.facebook.loading ? '⏳' : '✅'}</p>
          {platforms.facebook.error && <p style={{ color: 'red' }}>Error: {platforms.facebook.error}</p>}
          {platforms.facebook.userInfo && (
            <div>
              <p>Page: {platforms.facebook.userInfo.pageName}</p>
              <p>Page ID: {platforms.facebook.userInfo.pageId}</p>
            </div>
          )}
        </div>
        
        <div>
          <h4>Instagram</h4>
          <p>Connected: {platforms.instagram.connected ? '✅' : '❌'}</p>
          <p>Loading: {platforms.instagram.loading ? '⏳' : '✅'}</p>
          {platforms.instagram.error && <p style={{ color: 'red' }}>Error: {platforms.instagram.error}</p>}
          {platforms.instagram.userInfo && (
            <div>
              <p>Username: @{platforms.instagram.userInfo.username}</p>
              <p>Name: {platforms.instagram.userInfo.name}</p>
              <p>Auth Type: {platforms.instagram.userInfo.authType}</p>
            </div>
          )}
        </div>
      </div>
      
      <div>
        <h4>Summary</h4>
        <p>Total Connected: {summary.totalConnected}/{summary.totalPlatforms}</p>
        <p>Any Loading: {summary.anyLoading ? '⏳' : '✅'}</p>
        <p>Any Errors: {summary.anyError ? '❌' : '✅'}</p>
      </div>
    </div>
  );
};

/**
 * Social Media Health Example
 */
export const SocialMediaHealthExample = () => {
  const { 
    platforms, 
    overall 
  } = useSocialMediaHealth();

  return (
    <div>
      <h3>Social Media Health</h3>
      
      <div style={{ display: 'flex', gap: '20px' }}>
        <div>
          <h4>Facebook Health</h4>
          <p>Status: {platforms.facebook.status}</p>
          <p>Last Activity: {platforms.facebook.lastActivity ? new Date(platforms.facebook.lastActivity).toLocaleDateString() : 'Never'}</p>
          <p>Error Count: {platforms.facebook.errorCount}</p>
        </div>
        
        <div>
          <h4>Instagram Health</h4>
          <p>Status: {platforms.instagram.status}</p>
          <p>Last Activity: {platforms.instagram.lastActivity ? new Date(platforms.instagram.lastActivity).toLocaleDateString() : 'Never'}</p>
          <p>Error Count: {platforms.instagram.errorCount}</p>
        </div>
      </div>
      
      <div>
        <h4>Overall Health</h4>
        <p>Status: {overall.status}</p>
        <p>Last Activity: {overall.lastActivity ? new Date(overall.lastActivity).toLocaleDateString() : 'Never'}</p>
        <p>Total Errors: {overall.totalErrors}</p>
      </div>
    </div>
  );
};

// ====================== MAIN DASHBOARD EXAMPLE ==================

/**
 * Complete Social Media Dashboard Example
 */
export const SocialMediaDashboard = () => {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Social Media Management Dashboard</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
        <FacebookAuthExample />
        <InstagramAuthExample />
        <CombinedSocialMediaExample />
        <ContentManagementExample />
        <EngagementManagementExample />
        <AuthenticationManagementExample />
        <SocialMediaStatusExample />
        <SocialMediaHealthExample />
      </div>
      
      <div style={{ marginTop: '40px' }}>
        <h2>Individual Platform Examples</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
          <FacebookPostsExample />
          <InstagramPostsExample />
          <InstagramMessagingExample />
        </div>
      </div>
    </div>
  );
};

export default SocialMediaDashboard;
