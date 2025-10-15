import { FacebookAccount, InstagramAccount } from '../models/index.js';

/**
 * Production-Grade Rate Limiting Service
 * Manages API quotas and rate limits for social media platforms
 */
class RateLimitService {
  constructor() {
    this.rateLimits = new Map();
    this.quotaLimits = new Map();
    
    // Platform-specific rate limits
    this.platformLimits = {
      facebook: {
        callsPerHour: 200,
        callsPerDay: 4800,
        postsPerDay: 100,
        commentsPerHour: 100
      },
      instagram: {
        callsPerHour: 200,
        callsPerDay: 4800,
        postsPerDay: 100,
        commentsPerHour: 100,
        messagesPerDay: 1000
      }
    };
  }

  /**
   * Check if user can make API call
   */
  async canMakeApiCall(userId, platform, operation = 'api_call') {
    try {
      const account = await this.getAccount(userId, platform);
      if (!account) {
        throw new Error(`No ${platform} account found for user ${userId}`);
      }

      const limits = this.platformLimits[platform];
      const now = new Date();
      const hourKey = `${userId}_${platform}_${now.getHours()}_${now.getDate()}`;
      const dayKey = `${userId}_${platform}_${now.getDate()}_${now.getMonth()}`;

      // Check hourly limits
      const hourlyCalls = this.rateLimits.get(hourKey) || 0;
      if (hourlyCalls >= limits.callsPerHour) {
        return {
          allowed: false,
          reason: 'hourly_limit_exceeded',
          resetTime: new Date(now.getTime() + (60 - now.getMinutes()) * 60000),
          limit: limits.callsPerHour,
          used: hourlyCalls
        };
      }

      // Check daily limits
      const dailyCalls = this.rateLimits.get(dayKey) || 0;
      if (dailyCalls >= limits.callsPerDay) {
        return {
          allowed: false,
          reason: 'daily_limit_exceeded',
          resetTime: new Date(now.getTime() + (24 - now.getHours()) * 3600000),
          limit: limits.callsPerDay,
          used: dailyCalls
        };
      }

      // Check operation-specific limits
      if (operation === 'post' && account.publishingStats.postsPublishedToday >= limits.postsPerDay) {
        return {
          allowed: false,
          reason: 'daily_posts_limit_exceeded',
          resetTime: new Date(now.getTime() + (24 - now.getHours()) * 3600000),
          limit: limits.postsPerDay,
          used: account.publishingStats.postsPublishedToday
        };
      }

      if (operation === 'comment' && account.apiUsage.callsToday >= limits.commentsPerHour) {
        return {
          allowed: false,
          reason: 'hourly_comments_limit_exceeded',
          resetTime: new Date(now.getTime() + (60 - now.getMinutes()) * 60000),
          limit: limits.commentsPerHour,
          used: account.apiUsage.callsToday
        };
      }

      return {
        allowed: true,
        remaining: {
          hourly: limits.callsPerHour - hourlyCalls,
          daily: limits.callsPerDay - dailyCalls,
          posts: limits.postsPerDay - account.publishingStats.postsPublishedToday
        }
      };
    } catch (error) {
      console.error('Rate limit check error:', error);
      return {
        allowed: false,
        reason: 'error',
        error: error.message
      };
    }
  }

  /**
   * Record API call usage
   */
  async recordApiCall(userId, platform, operation = 'api_call') {
    try {
      const account = await this.getAccount(userId, platform);
      if (!account) {
        throw new Error(`No ${platform} account found for user ${userId}`);
      }

      const now = new Date();
      const hourKey = `${userId}_${platform}_${now.getHours()}_${now.getDate()}`;
      const dayKey = `${userId}_${platform}_${now.getDate()}_${now.getMonth()}`;

      // Update in-memory counters
      this.rateLimits.set(hourKey, (this.rateLimits.get(hourKey) || 0) + 1);
      this.rateLimits.set(dayKey, (this.rateLimits.get(dayKey) || 0) + 1);

      // Update account statistics
      await account.updateApiUsage();

      // Update operation-specific stats
      if (operation === 'post') {
        await account.updatePublishingStats();
      }

      // Clean up old entries
      this.cleanupOldEntries();

      return true;
    } catch (error) {
      console.error('Record API call error:', error);
      return false;
    }
  }

  /**
   * Get rate limit status for user
   */
  async getRateLimitStatus(userId, platform) {
    try {
      const account = await this.getAccount(userId, platform);
      if (!account) {
        throw new Error(`No ${platform} account found for user ${userId}`);
      }

      const limits = this.platformLimits[platform];
      const now = new Date();
      const hourKey = `${userId}_${platform}_${now.getHours()}_${now.getDate()}`;
      const dayKey = `${userId}_${platform}_${now.getDate()}_${now.getMonth()}`;

      const hourlyCalls = this.rateLimits.get(hourKey) || 0;
      const dailyCalls = this.rateLimits.get(dayKey) || 0;

      return {
        platform,
        limits: {
          callsPerHour: limits.callsPerHour,
          callsPerDay: limits.callsPerDay,
          postsPerDay: limits.postsPerDay
        },
        usage: {
          hourlyCalls,
          dailyCalls,
          postsToday: account.publishingStats.postsPublishedToday,
          apiCallsToday: account.apiUsage.callsToday
        },
        remaining: {
          hourly: Math.max(0, limits.callsPerHour - hourlyCalls),
          daily: Math.max(0, limits.callsPerDay - dailyCalls),
          posts: Math.max(0, limits.postsPerDay - account.publishingStats.postsPublishedToday)
        },
        resetTimes: {
          hourly: new Date(now.getTime() + (60 - now.getMinutes()) * 60000),
          daily: new Date(now.getTime() + (24 - now.getHours()) * 3600000)
        }
      };
    } catch (error) {
      console.error('Get rate limit status error:', error);
      throw error;
    }
  }

  /**
   * Wait for rate limit reset
   */
  async waitForRateLimitReset(userId, platform, reason) {
    const status = await this.getRateLimitStatus(userId, platform);
    
    let resetTime;
    if (reason === 'hourly_limit_exceeded') {
      resetTime = status.resetTimes.hourly;
    } else if (reason === 'daily_limit_exceeded') {
      resetTime = status.resetTimes.daily;
    } else {
      resetTime = new Date(Date.now() + 60000); // Default 1 minute
    }

    const waitTime = resetTime.getTime() - Date.now();
    if (waitTime > 0) {
      console.log(`Rate limit exceeded for ${userId} on ${platform}. Waiting ${waitTime}ms`);
      await this.sleep(waitTime);
    }
  }

  /**
   * Get account based on platform
   */
  async getAccount(userId, platform) {
    if (platform === 'facebook') {
      return await FacebookAccount.findActiveByUserId(userId);
    } else if (platform === 'instagram') {
      return await InstagramAccount.findActiveByUserId(userId);
    }
    throw new Error(`Unsupported platform: ${platform}`);
  }

  /**
   * Clean up old rate limit entries
   */
  cleanupOldEntries() {
    const now = new Date();
    const oneHourAgo = now.getTime() - 3600000;
    const oneDayAgo = now.getTime() - 86400000;

    for (const [key, timestamp] of this.rateLimits.entries()) {
      if (timestamp < oneHourAgo) {
        this.rateLimits.delete(key);
      }
    }

    for (const [key, timestamp] of this.quotaLimits.entries()) {
      if (timestamp < oneDayAgo) {
        this.quotaLimits.delete(key);
      }
    }
  }

  /**
   * Sleep utility
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get platform limits
   */
  getPlatformLimits(platform) {
    return this.platformLimits[platform] || null;
  }

  /**
   * Update platform limits (for configuration)
   */
  updatePlatformLimits(platform, limits) {
    if (this.platformLimits[platform]) {
      this.platformLimits[platform] = { ...this.platformLimits[platform], ...limits };
    }
  }

  /**
   * Reset rate limits for user (admin function)
   */
  async resetRateLimits(userId, platform) {
    try {
      const account = await this.getAccount(userId, platform);
      if (!account) {
        throw new Error(`No ${platform} account found for user ${userId}`);
      }

      // Reset account statistics
      account.apiUsage.callsToday = 0;
      account.publishingStats.postsPublishedToday = 0;
      await account.save();

      // Clear in-memory counters
      const now = new Date();
      const hourKey = `${userId}_${platform}_${now.getHours()}_${now.getDate()}`;
      const dayKey = `${userId}_${platform}_${now.getDate()}_${now.getMonth()}`;
      
      this.rateLimits.delete(hourKey);
      this.rateLimits.delete(dayKey);

      return true;
    } catch (error) {
      console.error('Reset rate limits error:', error);
      return false;
    }
  }
}

// Export singleton instance
export const rateLimitService = new RateLimitService();
export default rateLimitService;
