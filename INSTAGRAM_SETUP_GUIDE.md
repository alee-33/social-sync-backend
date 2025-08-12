# 🚀 Instagram Business API Setup & Testing Guide

## 📋 Complete Guide for Instagram CRUD Operations Testing

This guide will walk you through setting up a dummy Instagram Business account and testing all CRUD operations for Posts, Comments, and Messages using the **Business Login for Instagram** (standalone method).

---

## 🎯 **STEP 1: Prerequisites & Account Setup**

### 1.1 Create Instagram Business Account
1. **Download Instagram App** on your mobile device
2. **Create New Instagram Account** or use existing personal account
3. **Switch to Business Account**:
   - Go to Settings → Account → Switch to Professional Account
   - Select "Business" (not Creator)
   - Choose a category (e.g., "Software Company", "Marketing Agency")
   - Complete business profile setup

### 1.2 Facebook Developer Account Setup
1. **Go to** [Facebook Developers](https://developers.facebook.com/)
2. **Create Developer Account** if you don't have one
3. **Create New App**:
   - App Type: "Business"
   - App Name: "Instagram Business Manager Test"
   - App Contact Email: Your email

### 1.3 App Configuration
1. **Add Instagram Basic Display Product**:
   - In your Facebook App dashboard (https://developers.facebook.com/apps/YOUR_APP_ID/)
   - Go to "Add Product" → Find "Instagram Basic Display"
   - Click "Set Up"

2. **Add Facebook Login Product** (Required for business APIs):
   - Go to "Add Product" → Find "Facebook Login"
   - Click "Set Up"

3. **Configure App Settings**:
   - **Basic Settings**: Add `localhost` to App Domains
   - **Instagram Basic Display Settings**: Add valid OAuth redirect URI
   - **Facebook Login Settings**: Add valid OAuth redirect URI
   - App ID: `[YOUR_APP_ID]`
   - App Secret: `[YOUR_APP_SECRET]`
   - Valid OAuth Redirect URIs: `http://localhost:5000/api/v1/instagram/auth/callback`

---

## 🔧 **STEP 2: Environment Configuration**

### 2.1 Update Backend Environment Variables

Create or update your `.env` file in the backend directory:

```env
# Instagram Business API Configuration
SOCIAL_CLIENT_ID=your_app_id_here
SOCIAL_CLIENT_SECRET=your_app_secret_here
SOCIAL_REDIRECT_URI=http://localhost:5000/api/v1/instagram/auth/callback

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/revengers_social_media

# Server Configuration
PORT=5000
NODE_ENV=development

# Instagram API Settings
INSTAGRAM_API_VERSION=v23.0
INSTAGRAM_BASE_URL=https://graph.instagram.com
FACEBOOK_BASE_URL=https://graph.facebook.com
```

### 2.2 Install Required Dependencies

Run these commands in your backend directory:

```bash
# Install main dependencies if not already installed
npm install express mongoose axios dotenv cors helmet morgan

# Install development dependencies
npm install -D nodemon concurrently
```

---

## 🚀 **STEP 3: Start Your Backend Server**

### 3.1 Start the Server
```bash
cd /home/abdullah-khawar/Documents/REVENGERS/backend
npm run dev
```

### 3.2 Verify Server is Running
Open browser and go to: `http://localhost:5000/api/v1/instagram/health`

You should see:
```json
{
  "success": true,
  "message": "Instagram module is healthy - Enhanced API v2.1",
  "version": "2.1.0",
  "features": [
    "Business Login for Instagram",
    "Instagram Messaging API (Complete CRUD)",
    "Instagram Comments API (Complete CRUD)",
    "Content Publishing (Images, Videos, Reels, Carousels)"
  ]
}
```

---

## 🔐 **STEP 4: Instagram Business Login Authentication**

### 4.1 Start Authentication Flow

**Method 1: Direct Browser Authentication**
1. Open browser and go to:
```
http://localhost:3000/api/instagram/auth/business-login?user_id=test_user_123
```

**Method 2: Programmatic Authentication (Recommended)**
```javascript
// Test authentication endpoint
const authUrl = 'http://localhost:3000/api/instagram/auth/business-login';
const params = new URLSearchParams({
  user_id: 'test_user_123',
  return_url: 'http://localhost:3000/auth-success'
});

window.location.href = `${authUrl}?${params}`;
```

### 4.2 Complete Instagram Authorization
1. **Instagram Login Page** will open
2. **Log in** with your Instagram Business account
3. **Authorize** the app permissions:
   - ✅ `instagram_business_basic`
   - ✅ `instagram_business_manage_messages`
   - ✅ `instagram_business_manage_comments`
   - ✅ `instagram_business_content_publish`

### 4.3 Verify Authentication Success
After successful auth, you'll be redirected to callback URL with tokens.

---

## 📱 **STEP 5: Test Instagram CRUD Operations**

### 5.1 Test User Account Information
```bash
# Get authenticated user info
curl -X GET "http://localhost:3000/api/instagram/users/test_user_123/profile"
```

### 5.2 Test Posts CRUD Operations

#### 📝 **CREATE: Publish a Test Post**
```bash
# Publish an image post
curl -X POST "http://localhost:3000/api/instagram/content/test_user_123/publish/image" \
  -H "Content-Type: application/json" \
  -d '{
    "image_url": "https://picsum.photos/800/800",
    "caption": "Test post from Instagram Business API! 🚀 #testing #api",
    "location_id": null
  }'
```

#### 📖 **READ: Get User Posts**
```bash
# Get all user media
curl -X GET "http://localhost:3000/api/instagram/content/test_user_123/media?limit=10"
```

#### ✏️ **UPDATE: Update Post Caption** (Limited by Instagram API)
```bash
# Get insights for a post
curl -X GET "http://localhost:3000/api/instagram/content/test_user_123/media/{MEDIA_ID}/insights"
```

#### 🗑️ **DELETE: Delete Post** (Limited by Instagram API)
```bash
# Note: Instagram doesn't allow deletion via API for most content types
# But you can get media info to manually delete
curl -X GET "http://localhost:3000/api/instagram/content/test_user_123/media/{MEDIA_ID}"
```

### 5.3 Test Comments CRUD Operations

#### 📝 **CREATE: Reply to Comments**
```bash
# Reply to a comment
curl -X POST "http://localhost:3000/api/instagram/comments/test_user_123/comment/{COMMENT_ID}/reply" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Thanks for your comment! 🙏"
  }'
```

#### 📖 **READ: Get Post Comments**
```bash
# Get all comments for a media
curl -X GET "http://localhost:3000/api/instagram/comments/test_user_123/media/{MEDIA_ID}/comments?limit=25"

# Get specific comment details
curl -X GET "http://localhost:3000/api/instagram/comments/test_user_123/comment/{COMMENT_ID}"

# Get comment replies
curl -X GET "http://localhost:3000/api/instagram/comments/test_user_123/comment/{COMMENT_ID}/replies"
```

#### ✏️ **UPDATE: Moderate Comments**
```bash
# Hide a comment
curl -X POST "http://localhost:3000/api/instagram/comments/test_user_123/comment/{COMMENT_ID}/hide"

# Unhide a comment
curl -X POST "http://localhost:3000/api/instagram/comments/test_user_123/comment/{COMMENT_ID}/unhide"

# Disable comments on media
curl -X POST "http://localhost:3000/api/instagram/comments/test_user_123/media/{MEDIA_ID}/disable-comments"

# Enable comments on media
curl -X POST "http://localhost:3000/api/instagram/comments/test_user_123/media/{MEDIA_ID}/enable-comments"
```

#### 🗑️ **DELETE: Delete Comments**
```bash
# Delete a comment
curl -X DELETE "http://localhost:3000/api/instagram/comments/test_user_123/comment/{COMMENT_ID}"
```

### 5.4 Test Messages CRUD Operations

#### 📝 **CREATE: Send Messages**
```bash
# Send text message
curl -X POST "http://localhost:3000/api/instagram/messaging/test_user_123/send" \
  -H "Content-Type: application/json" \
  -d '{
    "recipient_id": "{RECIPIENT_INSTAGRAM_ID}",
    "message": {
      "text": "Hello! Thanks for following us! 👋"
    }
  }'

# Send media message
curl -X POST "http://localhost:3000/api/instagram/messaging/test_user_123/send-media" \
  -H "Content-Type: application/json" \
  -d '{
    "recipient_id": "{RECIPIENT_INSTAGRAM_ID}",
    "media_url": "https://picsum.photos/400/400",
    "media_type": "image"
  }'
```

#### 📖 **READ: Get Conversations & Messages**
```bash
# Get all conversations
curl -X GET "http://localhost:3000/api/instagram/messaging/test_user_123/conversations?limit=25"

# Get specific conversation
curl -X GET "http://localhost:3000/api/instagram/messaging/test_user_123/conversation/{CONVERSATION_ID}"

# Get conversation messages
curl -X GET "http://localhost:3000/api/instagram/messaging/test_user_123/conversation/{CONVERSATION_ID}/messages"
```

#### ✏️ **UPDATE: Message Management**
```bash
# Mark message as read
curl -X POST "http://localhost:3000/api/instagram/messaging/test_user_123/message/{MESSAGE_ID}/read"

# Update message status
curl -X PUT "http://localhost:3000/api/instagram/messaging/test_user_123/message/{MESSAGE_ID}/status" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "delivered"
  }'
```

#### 🗑️ **DELETE: Delete Messages**
```bash
# Delete a message
curl -X DELETE "http://localhost:3000/api/instagram/messaging/test_user_123/message/{MESSAGE_ID}"

# Delete entire conversation
curl -X DELETE "http://localhost:3000/api/instagram/messaging/test_user_123/conversation/{CONVERSATION_ID}"
```

---

## 🧪 **STEP 6: Advanced Testing with Analytics**

### 6.1 Comment Analytics
```bash
# Get comment analytics for a post
curl -X GET "http://localhost:3000/api/instagram/comments/test_user_123/media/{MEDIA_ID}/analytics"

# Search comments by text
curl -X GET "http://localhost:3000/api/instagram/comments/test_user_123/media/{MEDIA_ID}/search?query=great&case_sensitive=false"

# Get moderation summary
curl -X GET "http://localhost:3000/api/instagram/comments/test_user_123/media/{MEDIA_ID}/moderation-summary?days=7"
```

### 6.2 Messaging Analytics
```bash
# Get messaging insights
curl -X GET "http://localhost:3000/api/instagram/messaging/test_user_123/insights?period=day&limit=30"

# Get conversation analytics
curl -X GET "http://localhost:3000/api/instagram/messaging/test_user_123/conversation/{CONVERSATION_ID}/analytics"
```

### 6.3 Bulk Operations
```bash
# Bulk moderate comments
curl -X POST "http://localhost:3000/api/instagram/comments/test_user_123/bulk-moderate" \
  -H "Content-Type: application/json" \
  -d '{
    "operations": [
      {
        "comment_id": "{COMMENT_ID_1}",
        "action": "hide"
      },
      {
        "comment_id": "{COMMENT_ID_2}",
        "action": "reply",
        "message": "Thanks for your feedback!"
      }
    ]
  }'

# Bulk send messages
curl -X POST "http://localhost:3000/api/instagram/messaging/test_user_123/bulk-send" \
  -H "Content-Type: application/json" \
  -d '{
    "recipients": ["{RECIPIENT_ID_1}", "{RECIPIENT_ID_2}"],
    "message": {
      "text": "Hello everyone! 👋"
    }
  }'
```

---

## 🔍 **STEP 7: Testing Tools & Scripts**

### 7.1 Run Automated Test Suite
```bash
# Navigate to backend directory
cd /home/abdullah-khawar/Documents/REVENGERS/backend

# Run Instagram comments test suite
node src/modules/instagram/tests/commentsTest.js

# Run messaging test suite (if available)
node src/modules/instagram/tests/messagingTest.js
```

### 7.2 Postman Collection
Import the following Postman collection for easy testing:

```json
{
  "info": {
    "name": "Instagram Business API - CRUD Operations",
    "description": "Complete test suite for Instagram Business API"
  },
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:3000/api/instagram"
    },
    {
      "key": "user_id",
      "value": "test_user_123"
    }
  ]
}
```

---

## 🎯 **STEP 8: Expected Results & Verification**

### 8.1 Successful Authentication
✅ **Expected**: Access tokens stored in database
✅ **Expected**: User profile information retrieved
✅ **Expected**: Instagram Business ID obtained

### 8.2 Posts Operations
✅ **CREATE**: Successfully publish image/video posts
✅ **READ**: Retrieve user media with metadata
✅ **UPDATE**: Get insights and engagement metrics
✅ **DELETE**: Identify media for manual deletion

### 8.3 Comments Operations
✅ **CREATE**: Reply to comments, send private messages
✅ **READ**: Get all comments, replies, analytics
✅ **UPDATE**: Hide/unhide, enable/disable comments
✅ **DELETE**: Remove inappropriate comments

### 8.4 Messages Operations
✅ **CREATE**: Send text and media messages
✅ **READ**: Retrieve conversations and message history
✅ **UPDATE**: Mark as read, update status
✅ **DELETE**: Remove messages and conversations

---

## 🚨 **STEP 9: Troubleshooting Common Issues**

### 9.1 Authentication Issues
**Problem**: "Invalid OAuth Redirect URI"
**Solution**: 
1. Check Facebook App settings
2. Ensure redirect URI matches exactly: `http://localhost:3000/api/instagram/auth/callback`

**Problem**: "Instagram Business account required"
**Solution**: 
1. Verify your Instagram account is set to Business
2. Complete business profile setup

### 9.2 API Permission Issues
**Problem**: "Insufficient permissions for this action"
**Solution**: 
1. Check required permissions in Facebook App
2. Re-authenticate to grant missing permissions

### 9.3 Content Publishing Issues
**Problem**: "Unable to publish content"
**Solution**: 
1. Ensure image/video URLs are publicly accessible
2. Check file size and format requirements
3. Verify Instagram content policies

---

## 📚 **STEP 10: API Documentation Reference**

### 10.1 Available Endpoints Summary

**Authentication (2 endpoints)**
- `GET /auth/business-login` - Start Instagram Business Login
- `GET /auth/callback` - Handle OAuth callback

**Content Management (15 endpoints)**
- Image/Video publishing, media retrieval, insights

**Comments CRUD (16 endpoints)**
- Get, reply, hide, delete, analytics, bulk operations

**Messaging CRUD (18 endpoints)**
- Send, receive, read status, conversations, analytics

**Total: 51+ Instagram Business API endpoints**

### 10.2 Rate Limits
- **Standard**: 200 calls per hour per user
- **Marketing**: 4800 calls per hour per user
- **Messaging**: 1000 messages per day per user

---

## 🎉 **STEP 11: Success Criteria**

You've successfully set up Instagram Business API when you can:

✅ **Authenticate** with Instagram Business Login
✅ **Publish** a test post with image and caption
✅ **Get** all comments on your post
✅ **Reply** to a comment on your post
✅ **Send** a direct message to a follower
✅ **Hide** an inappropriate comment
✅ **Get** analytics for your posts and comments
✅ **Search** comments by keyword
✅ **Bulk moderate** multiple comments at once

---

## 🔧 **Next Steps**

1. **Set up webhooks** for real-time notifications
2. **Implement automated responses** based on comment sentiment
3. **Add content scheduling** functionality
4. **Create admin dashboard** for content management
5. **Implement AI-powered** comment moderation

---

## 📞 **Support & Resources**

- **Instagram Business API Documentation**: [Meta for Developers](https://developers.facebook.com/docs/instagram-business-login)
- **Graph API Explorer**: [Facebook Graph API Explorer](https://developers.facebook.com/tools/explorer/)
- **Instagram Business Help**: [Instagram Business Help Center](https://business.instagram.com/getting-started)

---

**Happy Testing! 🚀**
