import { facebookUsersService } from '../services/usersService.js';
import { successResponse, errorResponse } from '../../../shared/utils/response.js';

export class FacebookUsersController {
  // Get user details from Facebook API
  async getFacebookUserDetails(req, res) {
    try {
      const { accessToken } = req.query;

      if (!accessToken) {
        return errorResponse(res, 'Access token is required', 400);
      }

      const userDetails = await facebookUsersService.getUserDetails(accessToken);

      return successResponse(res, userDetails, 'Facebook user details retrieved successfully');
    } catch (error) {
      console.error('Get Facebook user details error:', error);
      return errorResponse(res, error.message, 400, error);
    }
  }

  // Get page details using Page Access Token
  async getPageDetails(req, res) {
    try {
      const { accessToken } = req.query;

      if (!accessToken) {
        return errorResponse(res, 'Access token is required', 400);
      }

      const pageDetails = await facebookUsersService.getPageDetails(accessToken);

      return successResponse(res, pageDetails, 'Page details retrieved successfully');
    } catch (error) {
      console.error('Get page details error:', error);
      return errorResponse(res, error.message, 400, error);
    }
  }

  // Get stored user data
  async getUser(req, res) {
    try {
      const { userId } = req.params;

      const user = await facebookUsersService.getStoredUser(userId);

      return successResponse(res, user, 'User data retrieved successfully');
    } catch (error) {
      console.error('Get user error:', error);
      return errorResponse(res, error.message, 404, error);
    }
  }

  // Update user profile
  async updateUser(req, res) {
    try {
      const { userId } = req.params;
      const updateData = req.body;

      const user = await facebookUsersService.updateUser(userId, updateData);

      return successResponse(res, {
        userId: user.userId,
        pageId: user.pageId,
        pageName: user.pageName,
        isActive: user.isActive,
        updatedAt: user.updatedAt
      }, 'User updated successfully');
    } catch (error) {
      console.error('Update user error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get user statistics and insights
  async getUserStats(req, res) {
    try {
      const { userId } = req.params;

      const stats = await facebookUsersService.getUserStats(userId);

      return successResponse(res, stats, 'User statistics retrieved successfully');
    } catch (error) {
      console.error('Get user stats error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Deactivate user account
  async deactivateUser(req, res) {
    try {
      const { userId } = req.params;

      const result = await facebookUsersService.deactivateUser(userId);

      return successResponse(res, result, 'User deactivated successfully');
    } catch (error) {
      console.error('Deactivate user error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Delete user account
  async deleteUser(req, res) {
    try {
      const { userId } = req.params;

      const result = await facebookUsersService.deleteUser(userId);

      return successResponse(res, result, 'User account deleted successfully');
    } catch (error) {
      console.error('Delete user error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get user activity summary
  async getUserActivity(req, res) {
    try {
      const { userId } = req.params;
      const { period = '30' } = req.query; // days

      // This would include posts, comments, engagement over the period
      // For now, return basic info
      const user = await facebookUsersService.getStoredUser(userId);

      return successResponse(res, {
        ...user,
        period: `${period} days`,
        // Additional activity metrics would go here
      }, 'User activity retrieved successfully');
    } catch (error) {
      console.error('Get user activity error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Export user data (for GDPR compliance)
  async exportUserData(req, res) {
    try {
      const { userId } = req.params;

      const userData = await facebookUsersService.getStoredUser(userId);
      const stats = await facebookUsersService.getUserStats(userId);

      const exportData = {
        userProfile: userData,
        statistics: stats,
        exportedAt: new Date().toISOString(),
        format: 'JSON'
      };

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="facebook_data_${userId}.json"`);
      
      return successResponse(res, exportData, 'User data exported successfully');
    } catch (error) {
      console.error('Export user data error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }
}

export const facebookUsersController = new FacebookUsersController();
export default facebookUsersController;
