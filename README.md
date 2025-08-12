# Revengers Backend - Modular Social Media Management API

## 🏗️ Architecture Overview

This backend has been completely refactored into a **production-ready, modular architecture** that organizes social media platforms into separate, self-contained modules. This structure is designed for scalability, maintainability, and easy addition of new social media platforms.

## 📁 Project Structure

```
src/
├── app.js                      # Main Express application
├── server.js                   # Server entry point
├── config/                     # Global configuration
│   ├── database.js            # MongoDB connection config
│   └── platforms.js           # Platform-specific configurations
├── shared/                     # Shared utilities and middleware
│   ├── middleware/
│   │   ├── errorHandler.js    # Global error handling
│   │   └── validation.js      # Request validation middleware
│   └── utils/
│       └── response.js        # Standardized API responses
└── modules/                    # Platform modules
    ├── facebook/              # Facebook module
    │   ├── routes/
    │   │   ├── index.js       # Main Facebook router
    │   │   ├── auth.js        # Authentication routes
    │   │   ├── posts.js       # Post management routes
    │   │   ├── comments.js    # Comment management routes
    │   │   └── users.js       # User management routes
    │   ├── controllers/
    │   │   ├── authController.js      # Auth business logic
    │   │   ├── postsController.js     # Posts business logic
    │   │   ├── commentsController.js  # Comments business logic
    │   │   └── usersController.js     # Users business logic
    │   ├── services/
    │   │   ├── authService.js         # Auth data operations
    │   │   ├── postsService.js        # Posts data operations
    │   │   ├── commentsService.js     # Comments data operations
    │   │   └── usersService.js        # Users data operations
    │   ├── models/
    │   │   └── FacebookUser.js        # Facebook user schema
    │   └── agents/
    │       └── facebookAgent.js       # AI content generation
    └── instagram/             # Instagram module
        ├── routes/
        │   ├── index.js       # Main Instagram router
        │   ├── auth.js        # Authentication routes
        │   ├── posts.js       # Post management routes
        │   └── users.js       # User management routes
        ├── controllers/
        │   ├── authController.js      # Auth business logic
        │   ├── postsController.js     # Posts business logic
        │   └── usersController.js     # Users business logic
        ├── services/
        │   ├── authService.js         # Auth data operations
        │   ├── postsService.js        # Posts data operations
        │   └── usersService.js        # Users data operations
        ├── models/
        │   └── InstagramUser.js       # Instagram user schema
        └── agents/
            └── instagramAgent.js      # AI content generation
```

## 🎯 Key Features

### Modular Architecture
- **Platform Isolation**: Each social media platform is completely self-contained
- **Scalable Structure**: Easy to add new platforms (TikTok, LinkedIn, Twitter, etc.)
- **Separation of Concerns**: Clear separation between routes, controllers, services, and models

### Facebook Module
- **Authentication**: OAuth 2.0 flow with Facebook Pages integration
- **Posts Management**: Create, read, update, delete posts with AI generation
- **Comments Management**: Manage post comments and replies
- **User Management**: User profiles, statistics, and insights
- **AI Content Generation**: Smart post content generation using OpenAI

### Instagram Module
- **Authentication**: Instagram Business Account integration via Facebook
- **Posts Management**: Photos, videos, carousels, and Reels
- **Media Management**: Advanced media container handling
- **User Management**: Account insights and analytics
- **AI Content Generation**: Captions, hashtags, and Reel content

### Shared Infrastructure
- **Standardized Responses**: Consistent API response format
- **Error Handling**: Comprehensive error management
- **Validation**: Request validation middleware
- **Database**: MongoDB with Mongoose ODM

## 🚀 API Endpoints

### Facebook API (`/api/v1/facebook`)

#### Authentication
- `GET /auth` - Initiate OAuth flow
- `GET /callback` - Handle OAuth callback
- `POST /manual-create` - Manual user creation
- `GET /auth/status/:userId` - Check auth status
- `POST /auth/refresh/:userId` - Refresh tokens

#### Posts
- `POST /posts/:userId` - Create AI-generated post
- `POST /posts/:userId/custom` - Create custom post
- `GET /posts/:userId` - Get user posts
- `GET /posts/:userId/:postId` - Get specific post
- `PUT /posts/:userId/:postId` - Update post
- `DELETE /posts/:userId/:postId` - Delete post
- `POST /posts/generate/content` - Generate post content

#### Comments
- `GET /comments/post/:userId/:postId` - Get post comments
- `POST /comments/post/:userId/:postId` - Create comment
- `POST /comments/post/:userId/:postId/generate` - Generate AI comment
- `DELETE /comments/:userId/:commentId` - Delete comment
- `POST /comments/:userId/:commentId/reply` - Reply to comment
- `POST /comments/:userId/:commentId/like` - Like comment

#### Users
- `GET /users/:userId` - Get user profile
- `PUT /users/:userId` - Update user profile
- `GET /users/:userId/stats` - Get user statistics
- `GET /users/:userId/activity` - Get user activity
- `DELETE /users/:userId` - Delete user account

### Instagram API (`/api/v1/instagram`)

#### Authentication
- `GET /auth` - Initiate OAuth flow
- `GET /callback` - Handle OAuth callback
- `GET /auth/status/:userId` - Check auth status
- `GET /auth/account/:userId` - Get account info
- `POST /auth/refresh/:userId` - Refresh tokens

#### Posts
- `POST /posts/:userId/photo` - Create photo post
- `POST /posts/:userId/video` - Create video post
- `POST /posts/:userId/carousel` - Create carousel post
- `POST /posts/:userId/reel` - Create Reel
- `GET /posts/:userId` - Get user media
- `GET /posts/:userId/:mediaId` - Get specific media
- `POST /posts/generate/caption` - Generate caption
- `POST /posts/generate/reel-caption` - Generate Reel caption
- `POST /posts/generate/hashtags` - Generate hashtags

#### Users
- `GET /users/:userId` - Get user profile
- `GET /users/:userId/stats` - Get user statistics
- `GET /users/:userId/insights` - Get insights dashboard
- `GET /users/:userId/media/:mediaId/insights` - Get media insights
- `GET /users/:userId/followers` - Get followers info

## 🛠️ Environment Variables

```env
# Database
MONGODB_URI=mongodb://localhost:27017/revengers

# Social Media OAuth
SOCIAL_CLIENT_ID=your_facebook_app_id
SOCIAL_CLIENT_SECRET=your_facebook_app_secret
SOCIAL_REDIRECT_URI=http://localhost:5000/api/v1/facebook/callback

# OpenAI for content generation
OPENAI_API_KEY=your_openai_api_key

# Server
PORT=5000
NODE_ENV=development
```

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Environment Variables
Create a `.env` file with the required environment variables.

### 3. Start Development Server
```bash
npm run dev
```

### 4. Test the API
```bash
# Health check
curl http://localhost:5000/api/health

# Facebook module health
curl http://localhost:5000/api/v1/facebook/health

# Instagram module health
curl http://localhost:5000/api/v1/instagram/health
```

## 📈 Adding New Social Media Platforms

To add a new platform (e.g., TikTok), create a new module:

```
src/modules/tiktok/
├── routes/
├── controllers/
├── services/
├── models/
└── agents/
```

Then update `src/app.js`:
```javascript
import tiktokRoutes from './modules/tiktok/routes/index.js';
app.use('/api/v1/tiktok', tiktokRoutes);
```

## 🔒 Security Features

- **Helmet.js**: Security headers
- **CORS**: Cross-origin resource sharing
- **Input Validation**: Request validation middleware
- **Error Handling**: Secure error responses
- **Token Management**: Secure OAuth token handling

## 📊 Features by Module

### Facebook Module Features
- ✅ OAuth 2.0 Authentication
- ✅ Page Integration
- ✅ Post Creation & Management
- ✅ Comment Management
- ✅ AI Content Generation
- ✅ User Analytics
- ✅ Error Handling
- ✅ CRUD Operations

### Instagram Module Features
- ✅ Business Account Integration
- ✅ Photo/Video/Carousel Posts
- ✅ Reels Support
- ✅ Media Container Management
- ✅ AI Caption Generation
- ✅ Hashtag Generation
- ✅ Insights & Analytics
- ✅ Resumable Uploads

## 🧪 Testing

Each module can be tested independently:

```bash
# Test Facebook authentication
curl "http://localhost:5000/api/v1/facebook/auth?userId=test-user"

# Test Instagram authentication
curl "http://localhost:5000/api/v1/instagram/auth?userId=test-user"
```

## 📝 Migration Notes

All existing functionality has been preserved and enhanced:
- Old routes are mapped to new modular structure
- Backward compatibility maintained where possible
- Enhanced error handling and validation
- Improved code organization and maintainability

## 🤝 Contributing

When adding new features:
1. Follow the modular structure
2. Add proper error handling
3. Include input validation
4. Write comprehensive tests
5. Update documentation

---

**This modular architecture provides a solid foundation for scaling your social media management platform to support any number of platforms while maintaining clean, maintainable code.**
