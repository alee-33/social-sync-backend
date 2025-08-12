import dotenv from 'dotenv';
dotenv.config();

export const instagramConfig = {
  // App credentials
  appId: process.env.INSTAGRAM_APP_ID || process.env.FACEBOOK_APP_ID || process.env.SOCIAL_CLIENT_ID,
  appSecret: process.env.INSTAGRAM_APP_SECRET || process.env.FACEBOOK_APP_SECRET || process.env.SOCIAL_CLIENT_SECRET,
  
  // OAuth configuration
  redirectUri: process.env.INSTAGRAM_REDIRECT_URI || process.env.SOCIAL_REDIRECT_URI,
  
  // API endpoints
  graphApiUrl: 'https://graph.facebook.com/v23.0',
  instagramApiUrl: 'https://graph.instagram.com/v23.0',
  uploadApiUrl: 'https://rupload.facebook.com',
  
  // Business Login for Instagram
  businessLoginUrl: 'https://instagram.com/oauth/authorize',
  
  // Default permissions
  defaultFacebookPermissions: [
    'instagram_content_publish',
    'pages_read_engagement',
    'pages_show_list',
    'ads_management',
    'ads_read'
  ],
  
  defaultBusinessPermissions: [
    'instagram_business_basic',
    'instagram_business_content_publish',
    'instagram_business_manage_messages',
    'instagram_business_manage_comments'
  ],
  
  // Rate limits
  publishingRateLimit: {
    maxPostsPer24Hours: 100,
    resetPeriodHours: 24
  },
  
  // Webhook configuration
  webhookVerifyToken: process.env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN || 'your_verify_token',
  
  // Media upload limits
  mediaLimits: {
    maxImageSizeMB: 8,
    maxVideoSizeMB: 100,
    maxVideoDurationSeconds: 60,
    maxCarouselItems: 10,
    supportedImageFormats: ['jpg', 'jpeg'],
    supportedVideoFormats: ['mp4', 'mov']
  }
};

// Legacy exports for backward compatibility
export const clientId = instagramConfig.appId;
export const clientSecret = instagramConfig.appSecret;
export const redirectUri = instagramConfig.redirectUri;
export const graphApiUrl = instagramConfig.graphApiUrl;

export default instagramConfig;
