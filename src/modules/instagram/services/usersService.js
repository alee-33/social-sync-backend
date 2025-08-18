import axios from "axios";
import { connectDB } from "../../../config/database.js";
import { InstagramUser } from "../models/InstagramUser.js";
import { platforms } from "../../../config/platforms.js";

export class InstagramUsersService {
  constructor() {
    this.baseUrl = "https://graph.instagram.com";
    this.apiVersion = platforms.instagram.apiVersion;
    this.graphApiUrl = `${this.baseUrl}/${this.apiVersion}`;
  }

  // Get Instagram Business Account details
  async getInstagramAccountDetails(
    userId,
    fields = "id,username,account_type,media_count"
  ) {
    try {
      await connectDB();

      const user = await InstagramUser.findActiveUser(userId);
      if (!user) {
        throw new Error("User not authenticated with Instagram");
      }

      const url = `${this.graphApiUrl}/${user.instagramBusinessId}`;
      const params = {
        fields,
        access_token: user.longLivedToken,
      };

      const { data } = await axios.get(url, { params });
      return data;
    } catch (error) {
      console.error(
        "Get Instagram account details error:",
        error.response?.data || error.message
      );
      throw new Error("Failed to fetch Instagram account details");
    }
  }

  // Get stored user data from database
  async getStoredUser(userId) {
    try {
      await connectDB();

      const user = await InstagramUser.findActiveUser(userId);
      if (!user) {
        throw new Error("User not found");
      }

      return {
        userId: user.userId,
        instagramBusinessId: user.instagramBusinessId,
        pageId: user.pageId,
        username: user.username,
        mediaCount: user.mediaIds.length,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };
    } catch (error) {
      console.error("Get stored user error:", error);
      throw error;
    }
  }

  // Update user profile
  async updateUser(userId, updateData) {
    try {
      await connectDB();

      const allowedUpdates = ["username", "isActive"];
      const filteredData = {};

      Object.keys(updateData).forEach((key) => {
        if (allowedUpdates.includes(key)) {
          filteredData[key] = updateData[key];
        }
      });

      const user = await InstagramUser.findOneAndUpdate(
        { userId },
        { ...filteredData, updatedAt: new Date() },
        { new: true }
      );

      if (!user) {
        throw new Error("User not found");
      }

      return user;
    } catch (error) {
      console.error("Update user error:", error);
      throw new Error("Failed to update user");
    }
  }

  // Deactivate user account
  async deactivateUser(userId) {
    try {
      await connectDB();

      const user = await InstagramUser.findOneAndUpdate(
        { userId },
        { isActive: false, updatedAt: new Date() },
        { new: true }
      );

      if (!user) {
        throw new Error("User not found");
      }

      return { success: true, message: "User deactivated successfully" };
    } catch (error) {
      console.error("Deactivate user error:", error);
      throw new Error("Failed to deactivate user");
    }
  }

  // Get user statistics and insights
  async getUserStats(userId) {
    try {
      await connectDB();

      const user = await InstagramUser.findActiveUser(userId);
      if (!user) {
        throw new Error("User not found");
      }

      // Get basic account info
      const accountInfo = await this.getInstagramAccountDetails(userId);

      // Get insights if available (requires sufficient permissions)
      let insights = null;
      try {
        const url = `${this.graphApiUrl}/${user.instagramBusinessId}/insights`;
        const params = {
          metric: "impressions,reach,profile_views",
          period: "day",
          access_token: user.longLivedToken,
        };

        const { data } = await axios.get(url, { params });
        insights = data.data;
      } catch (error) {
        console.log("Insights not available:", error.message);
      }

      return {
        userId: user.userId,
        instagramBusinessId: user.instagramBusinessId,
        username: accountInfo.username,
        accountType: accountInfo.account_type,
        totalMedia: accountInfo.media_count,
        accountAge: Math.floor(
          (new Date() - user.createdAt) / (1000 * 60 * 60 * 24)
        ), // days
        lastActive: user.updatedAt,
        insights,
      };
    } catch (error) {
      console.error("Get user stats error:", error);
      throw new Error("Failed to fetch user statistics");
    }
  }

  // Get user's media insights
  async getMediaInsights(
    userId,
    mediaId,
    metrics = ["impressions", "reach", "engagement"]
  ) {
    try {
      await connectDB();

      const user = await InstagramUser.findActiveUser(userId);
      if (!user) {
        throw new Error("User not authenticated with Instagram");
      }

      // Check if media belongs to user
      if (!user.mediaIds.includes(mediaId)) {
        throw new Error("Media not found for this user");
      }

      const url = `${this.graphApiUrl}/${mediaId}/insights`;
      const params = {
        metric: metrics.join(","),
        access_token: user.longLivedToken,
      };

      const { data } = await axios.get(url, { params });
      return data.data;
    } catch (error) {
      console.error(
        "Get media insights error:",
        error.response?.data || error.message
      );
      throw new Error("Failed to fetch media insights");
    }
  }

  // Delete user account and data
  async deleteUser(userId) {
    try {
      await connectDB();

      const user = await InstagramUser.findOneAndDelete({ userId });
      if (!user) {
        throw new Error("User not found");
      }

      return { success: true, message: "User account deleted successfully" };
    } catch (error) {
      console.error("Delete user error:", error);
      throw new Error("Failed to delete user account");
    }
  }

  // Get user's followers (if available)
  async getFollowers(userId, limit = 100) {
    try {
      await connectDB();

      const user = await InstagramUser.findActiveUser(userId);
      if (!user) {
        throw new Error("User not authenticated with Instagram");
      }

      const url = `${this.graphApiUrl}/${user.instagramBusinessId}`;
      const params = {
        fields: "followers_count",
        access_token: user.longLivedToken,
      };

      const { data } = await axios.get(url, { params });

      // Note: Instagram API doesn't provide follower list for privacy reasons
      // This only returns the count
      return {
        followers_count: data.followers_count,
        note: "Individual follower data is not available via Instagram API for privacy reasons",
      };
    } catch (error) {
      console.error(
        "Get followers error:",
        error.response?.data || error.message
      );
      throw new Error("Failed to fetch followers information");
    }
  }

  // Export user data (for GDPR compliance)
  async exportUserData(userId) {
    try {
      const userData = await this.getStoredUser(userId);
      const stats = await this.getUserStats(userId);

      const exportData = {
        userProfile: userData,
        statistics: stats,
        exportedAt: new Date().toISOString(),
        format: "JSON",
      };

      return exportData;
    } catch (error) {
      console.error("Export user data error:", error);
      throw new Error("Failed to export user data");
    }
  }
}

export const instagramUsersService = new InstagramUsersService();
export default instagramUsersService;
