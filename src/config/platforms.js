import dotenv from 'dotenv';
dotenv.config();

// Platform configuration
export const platforms = {
  facebook: {
    apiVersion: 'v23.0',
    baseUrl: 'https://graph.facebook.com',
    scopes: [
      'pages_read_engagement',
      'pages_manage_posts',
      'pages_show_list',
      'pages_manage_engagement',
      'pages_read_user_content',
      'public_profile',
      'email',
      'business_management',
      'pages_manage_metadata',
      'read_insights' 
    ]
  }, 
  instagram: { 
    apiVersion: process.env.INSTAGRAM_API_VERSION || 'v23.0',
    baseUrl: 'https://graph.facebook.com',
    scopes: [
      'instagram_basic',
      'instagram_content_publish',
      'instagram_manage_comments',
      'instagram_manage_insights',
      'instagram_manage_messages',
      'pages_show_list',
      // 'pages_read_engagement'
      //  'pages_read_engagement',
      // 'pages_manage_posts',
      // 'pages_show_list',
      // 'pages_manage_engagement',
      // 'pages_read_user_content',
      // 'public_profile',
      // 'email',
      // 'business_management',
      // 'pages_manage_metadata',
      // 'read_insights'
    ]
  }
};

// OAuth configuration
export const oauth = {
  clientId: process.env.SOCIAL_CLIENT_ID || process.env.FACEBOOK_CLIENT_ID || process.env.FACEBOOK_APP_ID || process.env.INSTAGRAM_CLIENT_ID || process.env.INSTAGRAM_APP_ID,
  clientSecret: process.env.SOCIAL_CLIENT_SECRET || process.env.FACEBOOK_CLIENT_SECRET || process.env.FACEBOOK_APP_SECRET || process.env.INSTAGRAM_CLIENT_SECRET || process.env.INSTAGRAM_APP_SECRET,
  facebookRedirectUri: process.env.FACEBOOK_REDIRECT_URI || process.env.SOCIAL_REDIRECT_URI || 'http://localhost:5000/api/v1/facebook/auth/callback',
  instagramRedirectUri: process.env.INSTAGRAM_REDIRECT_URI || process.env.SOCIAL_REDIRECT_URI || 'http://localhost:5000/api/v1/instagram/auth/callback'
};
 
// Legacy exports for backward compatibility
export const clientId = oauth.clientId;
export const clientSecret = oauth.clientSecret;
export const facebookRedirectUri = oauth.facebookRedirectUri;
export const instagramRedirectUri = oauth.instagramRedirectUri;
export const redirectUri = oauth.instagramRedirectUri; // Default to Instagram for backward compatibility
export const graphApiUrl = `${platforms.facebook.baseUrl}/${platforms.facebook.apiVersion}`;

export default { platforms, oauth };
