import { instagramAuthService } from '../services/enhancedAuthService.js';
import { successResponse, errorResponse } from '../../../shared/utils/response.js';

export class InstagramAuthController {
  // Generate OAuth URL and redirect
  async initAuth(req, res) {
    try {
      // Get userId from URL params first, then from query
      const userId = req.params.userId || req.query.userId;
      if (!userId) {
        return errorResponse(res, 'userId is required', 400);
      }
      const authUrl = instagramAuthService.generateAuthUrl(userId);
      res.redirect(authUrl);
    } catch (error) {
      console.error('Init auth error:', error);
      return errorResponse(res, 'Failed to initialize authentication', 500, error);
    }
  }

  // Handle OAuth callback
  async handleCallback(req, res) {
    const { code, state } = req.query;
    
    try {
      // Extract userId from state
      let userId = null;
      if (state && state.startsWith('userId=')) {
        userId = state.replace('userId=', '');
      } else {
        // If no userId in state, we need to get it from the Facebook user info
        // This happens when the user comes from Facebook authentication
        throw new Error('No userId found in state. Please ensure you are authenticated with Facebook first.');
      }

      // Exchange code for tokens
      const shortLivedToken = await instagramAuthService.getShortLivedToken(code);
      const longLivedToken = await instagramAuthService.getLongLivedToken(shortLivedToken);
      
      // Get user's pages
      const pages = await instagramAuthService.getUserPages(longLivedToken);
      console.log('DEBUG: Pages fetched from /me/accounts:', JSON.stringify(pages, null, 2));
      if (!pages.length) {
        throw new Error('No Facebook Pages found. Make sure your Instagram is linked to a Facebook Page.');
      }

      // Find first page with an Instagram business account
      let instagramBusinessId = null;
      let pageId = null;
      let pageAccessToken = null;

      for (const page of pages) {
        if (page.instagram_business_account && page.instagram_business_account.id) {
          instagramBusinessId = page.instagram_business_account.id;
          pageId = page.id;
          pageAccessToken = page.access_token;
          console.log(`DEBUG: Found Instagram business account for page ${page.id}:`, instagramBusinessId);
          break;
        } else {
          console.log(`DEBUG: No Instagram business account for page ${page.id}`);
        }
      }

      if (!instagramBusinessId) {
        throw new Error('No Instagram Business Account linked to any Page. Please link your Instagram account to a Facebook Page.');
      }

      // Get Instagram account info for username
      let username = null;
      try {
        const accountInfo = await instagramAuthService.getInstagramAccountInfo(userId);
        username = accountInfo.username;
      } catch (error) {
        console.log('Could not fetch username:', error.message);
      }

      // Store authentication data
      await instagramAuthService.storeUserAuth({
        userId,
        longLivedToken,
        pageAccessToken,
        instagramBusinessId,
        pageId,
        username
      });

      res.send(`
        <html>
          <body>
            <h2>Instagram Account Connected Successfully!</h2>
            <p>Instagram Business ID: ${instagramBusinessId}</p>
            ${username ? `<p>Username: @${username}</p>` : ''}
            <p>You can now close this window and return to the application.</p>
            <script>
              setTimeout(() => {
                window.close();
              }, 3000);
            </script>
          </body>
        </html>
      `);
    } catch (error) {
      console.error('OAuth callback error:', error);
      res.status(400).send(`
        <html>
          <body>
            <h2>Authentication Failed</h2>
            <p>Error: ${error.message}</p>
            <p>Please try again.</p>
          </body>
        </html>
      `);
    }
  }

  // Get user authentication status
  async getAuthStatus(req, res) {
    try {
      const { userId } = req.params;
      
      const user = await instagramAuthService.getUserAuth(userId);
      
      return successResponse(res, {
        isAuthenticated: true,
        userId: user.userId,
        instagramBusinessId: user.instagramBusinessId,
        pageId: user.pageId,
        username: user.username,
        connectedAt: user.createdAt
      }, 'User authentication status retrieved');
    } catch (error) {
      console.error('Get auth status error:', error);
      return errorResponse(res, error.message, 404, error);
    }
  }

  // Refresh tokens
  async refreshTokens(req, res) {
    try {
      const { userId } = req.params;
      
      const newToken = await instagramAuthService.refreshLongLivedToken(userId);

      return successResponse(res, {
        message: 'Token refreshed successfully',
        newTokenLength: newToken.length // Don't expose actual token
      });
    } catch (error) {
      console.error('Refresh tokens error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get Instagram account info
  async getAccountInfo(req, res) {
    try {
      const { userId } = req.params;
      
      const accountInfo = await instagramAuthService.getInstagramAccountInfo(userId);

      return successResponse(res, accountInfo, 'Instagram account info retrieved');
    } catch (error) {
      console.error('Get account info error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }
}

export const instagramAuthController = new InstagramAuthController();
export default instagramAuthController;
