import { facebookAuthService } from '../services/authService.js';
import { successResponse, errorResponse } from '../../../shared/utils/response.js';

export class FacebookAuthController {
  // Generate OAuth URL and redirect
  async initAuth(req, res) {
    try {
      const { userId } = req.query;
      const authUrl = facebookAuthService.generateAuthUrl(userId);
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
      // Extract userId from state (for tracking, not storage)
      let stateUserId = 'demo-user';
      if (state && state.startsWith('userId=')) {
        stateUserId = state.replace('userId=', '');
      }

      // Exchange code for tokens
      const shortLivedToken = await facebookAuthService.getShortLivedToken(code);
      const longLivedToken = await facebookAuthService.getLongLivedToken(shortLivedToken);

      // Fetch real Facebook user ID and info
      const meRes = await facebookAuthService.getMe(longLivedToken);
      const userId = meRes.id;
      const userName = meRes.name;

      // Get user's pages
      const pages = await facebookAuthService.getUserPages(longLivedToken);
      if (!pages.length) {
        throw new Error('No Facebook Pages found. Please create a Facebook Page first.');
      }

      // Use the first page
      const page = pages[0];

      // Store authentication data with real Facebook userId
      await facebookAuthService.storeUserAuth({
        userId,
        longLivedToken,
        pageAccessToken: page.access_token,
        pageId: page.id,
        pageName: page.name,
        userName
      });

      res.send(`
        <html>
          <body>
            <h2>Facebook Account Connected Successfully!</h2>
            <p>User: ${userName} (ID: ${userId})</p>
            <p>Page: ${page.name}</p>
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

  // Manual user creation for testing
  async createManualUser(req, res) {
    try {
      const { userId, pageAccessToken, pageId } = req.body;
      
      if (!userId || !pageAccessToken || !pageId) {
        return errorResponse(res, 'userId, pageAccessToken, and pageId are required', 400);
      }

      const user = await facebookAuthService.createManualUser({
        userId,
        pageAccessToken,
        pageId
      });

      return successResponse(res, {
        userId: user.userId,
        pageId: user.pageId
      }, 'User created successfully');
    } catch (error) {
      console.error('Create manual user error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get user authentication status
  async getAuthStatus(req, res) {
    try {
      const { userId } = req.params;
      
      const user = await facebookAuthService.getUserAuth(userId);
      
      return successResponse(res, {
        isAuthenticated: true,
        userId: user.userId,
        pageId: user.pageId,
        pageName: user.pageName,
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
      
      const user = await facebookAuthService.getUserAuth(userId);
      
      // Get fresh long-lived token
      const newLongLivedToken = await facebookAuthService.getLongLivedToken(user.longLivedToken);
      
      // Update stored token
      await facebookAuthService.storeUserAuth({
        userId,
        longLivedToken: newLongLivedToken,
        pageAccessToken: user.pageAccessToken,
        pageId: user.pageId,
        pageName: user.pageName
      });

      return successResponse(res, {
        message: 'Tokens refreshed successfully'
      });
    } catch (error) {
      console.error('Refresh tokens error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }
}

export const facebookAuthController = new FacebookAuthController();
export default facebookAuthController;
