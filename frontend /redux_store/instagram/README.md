# Instagram Module - Redux Integration

## 🎯 Overview

This Instagram module provides a complete Redux integration for your Instagram social media management platform. It includes comprehensive state management, API integration, and TypeScript support for all Instagram operations including posts, messaging, comments, and user management.

## 📁 Structure

```
redux_store/instagram/
├── instagramAuth.slice.ts          # Authentication state management
├── instagramAuth.thunk.ts          # Authentication API calls
├── instagramPosts.slice.ts         # Posts/Media state management
├── instagramPosts.thunk.ts         # Posts/Media API calls
├── instagramMessaging.slice.ts     # Messaging state management
├── instagramMessaging.thunk.ts     # Messaging API calls
├── instagramComments.slice.ts      # Comments state management
├── instagramComments.thunk.ts      # Comments API calls
├── instagramUsers.slice.ts         # Users state management
├── instagramUsers.thunk.ts         # Users API calls
├── instagram.hooks.ts              # Custom hooks for easy access
├── index.ts                        # Module exports
└── README.md                       # This documentation
```

## 🚀 Features

### ✅ **Complete Instagram API Coverage**
- **Authentication**: Traditional Facebook Login + Business Login for Instagram
- **Posts/Media Management**: Images, Videos, Reels, Carousels, Container-based publishing
- **Messaging API**: Text, Media, Quick Replies, Ice Breakers, Automated Flows
- **Comments Management**: Full CRUD operations, replies, moderation, analytics
- **User Management**: Profile management, insights, analytics, data export

### ✅ **Production-Grade Features**
- **TypeScript Support**: Full type safety with comprehensive interfaces
- **Error Handling**: Robust error management with user-friendly messages
- **Loading States**: Granular loading states for better UX
- **Optimistic Updates**: Immediate UI updates with rollback on failure
- **Pagination**: Built-in pagination support for large datasets
- **Filtering & Search**: Advanced filtering and search capabilities
- **Bulk Operations**: Efficient bulk operations for multiple items
- **Analytics**: Built-in analytics and insights support
- **Webhooks**: Real-time webhook handling for messages and comments
- **GDPR Compliance**: Data deletion and privacy features

## 📊 API Coverage

| Module | Endpoints | Features |
|--------|-----------|----------|
| **Authentication** | 8 routes | Traditional + Business Login, status check, token refresh, GDPR |
| **Posts/Media** | 12 routes | Container-based publishing, batch operations, analytics |
| **Messaging** | 20 routes | Complete messaging API, automation, insights |
| **Comments** | 16 routes | Full comment management, moderation, analytics |
| **Users** | 12 routes | Profile management, insights, analytics, data export |
| **Total** | **68 routes** | **Complete Instagram API integration** |

## 🛠️ Usage

### 1. **Authentication**

```typescript
import { useInstagramAuth } from '@/redux_store/instagram';

const MyComponent = () => {
  const { 
    isAuthenticated, 
    userId, 
    username, 
    authType,
    loading, 
    error,
    initAuth, 
    initBusinessAuth,
    getAuthStatus, 
    refreshTokens 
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
      {isAuthenticated ? (
        <p>Connected to Instagram: @{username} ({authType})</p>
      ) : (
        <div>
          <button onClick={handleTraditionalLogin}>Traditional Login</button>
          <button onClick={handleBusinessLogin}>Business Login</button>
        </div>
      )}
    </div>
  );
};
```

### 2. **Posts/Media Management**

```typescript
import { useInstagramPosts } from '@/redux_store/instagram';

const PostsComponent = () => {
  const { 
    media, 
    containers,
    loading, 
    error,
    publishImagePost, 
    publishVideoPost,
    publishReelsPost,
    publishCarouselPost,
    batchPublish,
    getUserMedia 
  } = useInstagramPosts();

  const handlePublishImage = async () => {
    await publishImagePost('user123', {
      image_url: 'https://example.com/image.jpg',
      caption: 'Beautiful sunset! 🌅',
      media_type: 'IMAGE'
    });
  };

  const handlePublishCarousel = async () => {
    await publishCarouselPost('user123', {
      media_items: [
        { media_type: 'IMAGE', media_url: 'https://example.com/image1.jpg' },
        { media_type: 'IMAGE', media_url: 'https://example.com/image2.jpg' }
      ],
      caption: 'Carousel post with multiple images!'
    });
  };

  const handleBatchPublish = async () => {
    await batchPublish('user123', {
      posts: [
        { type: 'image', data: { image_url: '...', caption: 'Post 1' } },
        { type: 'video', data: { video_url: '...', caption: 'Post 2' } }
      ]
    });
  };

  return (
    <div>
      <button onClick={handlePublishImage}>Publish Image</button>
      <button onClick={handlePublishCarousel}>Publish Carousel</button>
      <button onClick={handleBatchPublish}>Batch Publish</button>
      
      {media.map(post => (
        <div key={post.id}>
          <img src={post.media_url} alt={post.caption} />
          <p>{post.caption}</p>
          <p>Likes: {post.like_count}</p>
        </div>
      ))}
    </div>
  );
};
```

### 3. **Messaging Management**

```typescript
import { useInstagramMessaging } from '@/redux_store/instagram';

const MessagingComponent = () => {
  const { 
    conversations, 
    messages,
    loading, 
    error,
    sendTextMessage,
    sendMediaMessage,
    sendQuickReplyMessage,
    getConversations,
    getConversationMessages,
    markConversationAsRead
  } = useInstagramMessaging();

  const handleSendText = () => {
    sendTextMessage('user123', {
      recipient_id: 'ig_user_456',
      message_text: 'Hello! How can I help you?'
    });
  };

  const handleSendQuickReply = () => {
    sendQuickReplyMessage('user123', {
      recipient_id: 'ig_user_456',
      message_text: 'Please choose an option:',
      quick_replies: [
        { content_type: 'text', title: 'Support', payload: 'support' },
        { content_type: 'text', title: 'Sales', payload: 'sales' }
      ]
    });
  };

  const handleGetConversations = () => {
    getConversations('user123');
  };

  return (
    <div>
      <button onClick={handleSendText}>Send Text Message</button>
      <button onClick={handleSendQuickReply}>Send Quick Reply</button>
      <button onClick={handleGetConversations}>Load Conversations</button>
      
      {conversations.map(conv => (
        <div key={conv.id}>
          <h3>{conv.participants.data[0].username}</h3>
          <p>Unread: {conv.unread_count}</p>
          <button onClick={() => markConversationAsRead('user123', conv.id)}>
            Mark as Read
          </button>
        </div>
      ))}
    </div>
  );
};
```

### 4. **Comments Management**

```typescript
import { useInstagramComments } from '@/redux_store/instagram';

const CommentsComponent = () => {
  const { 
    comments, 
    loading, 
    error,
    getMediaComments, 
    replyToComment,
    hideComment,
    bulkModerateComments,
    getCommentAnalytics
  } = useInstagramComments();

  const handleGetComments = () => {
    getMediaComments('user123', 'media_456');
  };

  const handleReply = (commentId: string) => {
    replyToComment('user123', commentId, {
      message: 'Thanks for your comment!'
    });
  };

  const handleBulkModerate = () => {
    bulkModerateComments('user123', {
      operations: [
        { comment_id: 'comment1', action: 'hide' },
        { comment_id: 'comment2', action: 'delete' }
      ]
    });
  };

  return (
    <div>
      <button onClick={handleGetComments}>Load Comments</button>
      <button onClick={handleBulkModerate}>Bulk Moderate</button>
      
      {comments.map(comment => (
        <div key={comment.id}>
          <p><strong>{comment.from.username}:</strong> {comment.text}</p>
          <p>Likes: {comment.like_count}</p>
          <button onClick={() => handleReply(comment.id)}>Reply</button>
          <button onClick={() => hideComment('user123', comment.id)}>
            Hide
          </button>
        </div>
      ))}
    </div>
  );
};
```

### 5. **User Management**

```typescript
import { useInstagramUsers } from '@/redux_store/instagram';

const UserComponent = () => {
  const { 
    currentUser, 
    userStats, 
    userInsights,
    loading, 
    error,
    getUser, 
    getUserStats, 
    getUserInsights,
    exportUserData 
  } = useInstagramUsers();

  const handleGetUser = () => {
    getUser('user123');
  };

  const handleGetInsights = () => {
    getUserInsights('user123', '30d', undefined, undefined, ['reach', 'impressions']);
  };

  const handleExportData = () => {
    exportUserData('user123', 'json');
  };

  return (
    <div>
      <button onClick={handleGetUser}>Load User</button>
      <button onClick={handleGetInsights}>Get Insights</button>
      <button onClick={handleExportData}>Export Data</button>
      
      {currentUser && (
        <div>
          <h3>@{currentUser.username}</h3>
          <p>Followers: {currentUser.followers_count}</p>
          <p>Media: {currentUser.media_count}</p>
        </div>
      )}
      
      {userStats && (
        <div>
          <p>Total Media: {userStats.totalMedia}</p>
          <p>Engagement Rate: {userStats.engagementRate}%</p>
        </div>
      )}
    </div>
  );
};
```

### 6. **Combined Usage**

```typescript
import { useInstagram } from '@/redux_store/instagram';

const InstagramDashboard = () => {
  const { auth, posts, messaging, comments, users } = useInstagram();

  return (
    <div>
      <h2>Instagram Dashboard</h2>
      
      {/* Authentication Status */}
      <div>
        <h3>Authentication</h3>
        {auth.isAuthenticated ? (
          <p>✅ Connected to @{auth.username} ({auth.authType})</p>
        ) : (
          <div>
            <button onClick={() => auth.initAuth('user123')}>
              Traditional Login
            </button>
            <button onClick={() => auth.initBusinessAuth({ redirect_uri: '...' })}>
              Business Login
            </button>
          </div>
        )}
      </div>

      {/* Posts Section */}
      <div>
        <h3>Media ({posts.totalCount})</h3>
        <button onClick={() => posts.getUserMedia('user123')}>
          Load Media
        </button>
        {/* Media list */}
      </div>

      {/* Messaging Section */}
      <div>
        <h3>Messages</h3>
        <button onClick={() => messaging.getConversations('user123')}>
          Load Conversations
        </button>
        {/* Conversations list */}
      </div>

      {/* Comments Section */}
      <div>
        <h3>Comments</h3>
        <button onClick={() => comments.getMediaComments('user123', 'media_456')}>
          Load Comments
        </button>
        {/* Comments list */}
      </div>

      {/* User Stats */}
      <div>
        <h3>User Stats</h3>
        <button onClick={() => users.getUserStats('user123')}>
          Load Stats
        </button>
        {/* Stats display */}
      </div>
    </div>
  );
};
```

## 🔧 Advanced Features

### **Container-Based Publishing**

```typescript
// Create container first
const container = await posts.createContainer('user123', {
  image_url: 'https://example.com/image.jpg',
  caption: 'My post',
  media_type: 'IMAGE'
});

// Check status
const status = await posts.checkContainerStatus('user123', container.id);

// Publish when ready
if (status.status === 'FINISHED') {
  await posts.publishMedia('user123', container.id);
}
```

### **Advanced Messaging**

```typescript
// Send ice breaker message
await messaging.sendIceBreakerMessage('user123', {
  recipient_id: 'ig_user_456',
  question: 'What brings you here today?',
  call_to_actions: [
    { type: 'postback', title: 'Get Support', payload: 'support' },
    { type: 'web_url', title: 'Visit Website', url: 'https://example.com' }
  ]
});

// Setup automated flows
await messaging.createAutomatedFlow('user123', {
  name: 'Welcome Flow',
  trigger: 'keyword',
  conditions: { keywords: ['hello', 'hi'] },
  actions: [
    { type: 'send_message', data: { message: 'Welcome! How can I help?' } }
  ]
});
```

### **Comment Moderation**

```typescript
// Bulk moderate comments
await comments.bulkModerateComments('user123', {
  operations: [
    { comment_id: 'comment1', action: 'hide' },
    { comment_id: 'comment2', action: 'reply', message: 'Thanks!' },
    { comment_id: 'comment3', action: 'private_reply', message: 'Please check your DMs' }
  ]
});

// Get moderation summary
const summary = await comments.getModerationSummary('user123', 'media_456');
console.log(`Hidden: ${summary.hidden_comments}, Deleted: ${summary.deleted_comments}`);
```

### **Analytics & Insights**

```typescript
// Get user insights
const insights = await users.getUserInsights('user123', '30d', undefined, undefined, [
  'reach', 'impressions', 'profile_views', 'website_clicks'
]);

// Get comment analytics
const commentAnalytics = await comments.getCommentAnalytics('user123', 'media_456', '7d');

// Get messaging insights
const messagingInsights = await messaging.getMessagingInsights('user123', '30d');
```

## 📝 TypeScript Support

All Instagram operations are fully typed with comprehensive interfaces:

```typescript
import type {
  InstagramMedia,
  InstagramMessage,
  InstagramComment,
  InstagramUser,
  InstagramMediaCreatePayload,
  InstagramTextMessagePayload,
  InstagramCommentCreatePayload,
  InstagramUserUpdatePayload,
  InstagramMediaFilters,
  InstagramMessageFilters,
  InstagramCommentFilters,
  InstagramAnalytics,
} from '@/lib/types/instagram.types';
```

## 🚨 Error Handling

The module includes comprehensive error handling:

```typescript
const { error, loading } = useInstagramPosts();

if (error) {
  console.error('Instagram operation failed:', error);
}

if (loading.posts) {
  return <div>Loading posts...</div>;
}
```

## 🔄 State Management

The module provides granular state management:

```typescript
const { 
  loading: { auth, posts, messaging, comments, users, generate },
  error,
  // ... other state
} = useInstagram();
```

## 📈 Performance Optimizations

- **Optimistic Updates**: Immediate UI updates with rollback on failure
- **Pagination**: Built-in pagination to handle large datasets
- **Caching**: Redux state caching for better performance
- **Debouncing**: Built-in debouncing for search operations
- **Bulk Operations**: Efficient bulk operations to reduce API calls
- **Container Management**: Efficient container-based publishing workflow

## 🧪 Testing

The module is designed to be easily testable:

```typescript
import { renderHook } from '@testing-library/react';
import { useInstagramAuth } from '@/redux_store/instagram';

test('should initialize Instagram auth', () => {
  const { result } = renderHook(() => useInstagramAuth());
  
  expect(result.current.isAuthenticated).toBe(false);
  expect(result.current.loading).toBe(false);
});
```

## 🔐 Security

- **Token Management**: Secure token handling with automatic refresh
- **Input Validation**: Comprehensive input validation on all operations
- **Error Sanitization**: Safe error messages without sensitive data exposure
- **Rate Limiting**: Built-in rate limiting awareness
- **GDPR Compliance**: Data deletion and privacy features

## 📚 API Documentation

For detailed API documentation, refer to:
- [Instagram API Routes](../../lib/apiRoutes.ts)
- [Instagram Types](../../lib/types/instagram.types.ts)
- [Backend API Documentation](../../../README.md)

## 🚀 Next Steps

1. **Real-time Updates**: WebSocket integration for real-time notifications
2. **Advanced Analytics**: Enhanced analytics and reporting features
3. **Content Scheduling**: Advanced post scheduling with timezone support
4. **Content Templates**: Pre-built content templates for different industries
5. **AI Integration**: Enhanced AI features for content generation and moderation

---

**This Instagram module provides a production-ready, scalable solution for Instagram social media management with comprehensive TypeScript support, modern React patterns, and full API coverage including the latest Instagram Business API features.**
