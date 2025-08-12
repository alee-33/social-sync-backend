import { instagramUsersService } from '../services/usersService.js';
import { successResponse, errorResponse } from '../../../shared/utils/response.js';

export class InstagramUsersController {
  // Get Instagram account details from API
  async getInstagramAccountDetails(req, res) {
    try {
      const { userId } = req.params;
      const { fields } = req.query;

      const accountDetails = await instagramUsersService.getInstagramAccountDetails(userId, fields);

      return successResponse(res, accountDetails, 'Instagram account details retrieved successfully');
    } catch (error) {
      console.error('Get Instagram account details error:', error);
      return errorResponse(res, error.message, 400, error);
    }
  }

  // Get stored user data
  async getUser(req, res) {
    try {
      const { userId } = req.params;

      const user = await instagramUsersService.getStoredUser(userId);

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

      const user = await instagramUsersService.updateUser(userId, updateData);

      return successResponse(res, {
        userId: user.userId,
        instagramBusinessId: user.instagramBusinessId,
        username: user.username,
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

      const stats = await instagramUsersService.getUserStats(userId);

      return successResponse(res, stats, 'User statistics retrieved successfully');
    } catch (error) {
      console.error('Get user stats error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get media insights
  async getMediaInsights(req, res) {
    try {
      const { userId, mediaId } = req.params;
      const { metrics } = req.query;

      const metricsArray = metrics ? metrics.split(',') : undefined;
      const insights = await instagramUsersService.getMediaInsights(userId, mediaId, metricsArray);

      return successResponse(res, insights, 'Media insights retrieved successfully');
    } catch (error) {
      console.error('Get media insights error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get followers information
  async getFollowers(req, res) {
    try {
      const { userId } = req.params;
      const { limit = 100 } = req.query;

      const followers = await instagramUsersService.getFollowers(userId, parseInt(limit));

      return successResponse(res, followers, 'Followers information retrieved successfully');
    } catch (error) {
      console.error('Get followers error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Deactivate user account
  async deactivateUser(req, res) {
    try {
      const { userId } = req.params;

      const result = await instagramUsersService.deactivateUser(userId);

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

      const result = await instagramUsersService.deleteUser(userId);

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

      // This would include posts, engagement over the period
      // For now, return basic info with period
      const user = await instagramUsersService.getStoredUser(userId);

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

      const exportData = await instagramUsersService.exportUserData(userId);

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="instagram_data_${userId}.json"`);
      
      return successResponse(res, exportData, 'User data exported successfully');
    } catch (error) {
      console.error('Export user data error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get account insights dashboard
  async getInsightsDashboard(req, res) {
    try {
      const { userId } = req.params;
      const { period = 'day' } = req.query;

      // This would compile various insights into a dashboard format
      const stats = await instagramUsersService.getUserStats(userId);
      const user = await instagramUsersService.getStoredUser(userId);

      const dashboard = {
        overview: {
          username: stats.username,
          accountType: stats.accountType,
          totalMedia: stats.totalMedia,
          accountAge: stats.accountAge
        },
        performance: {
          insights: stats.insights,
          period
        },
        activity: {
          lastActive: user.updatedAt,
          mediaCount: user.mediaCount
        }
      };

      return successResponse(res, dashboard, 'Insights dashboard retrieved successfully');
    } catch (error) {
      console.error('Get insights dashboard error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }
}

export const instagramUsersController = new InstagramUsersController();
export default instagramUsersController;
