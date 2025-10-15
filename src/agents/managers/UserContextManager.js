// ====================== USER CONTEXT MANAGER ==================

import mongoose from 'mongoose';
import { User } from "../../shared/models/User.js";
import { FacebookAccount } from "../../shared/models/FacebookAccount.js";
import { InstagramAccount } from "../../shared/models/InstagramAccount.js";

// ====================== USER CONTEXT MANAGER ==================

export class UserContextManager {
  constructor() {
    this.contextCache = new Map();
    this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
  }

  // ====================== CONTEXT RETRIEVAL ====================

  async getContext(input) {
    const { userId } = input;
    
    try {
      // Check cache first
      const cachedContext = this.getCachedContext(userId);
      if (cachedContext) {
        return cachedContext;
      }
      
      // Fetch from database
      const context = await this.fetchUserContext(userId);
      
      // Cache the context
      this.cacheContext(userId, context);
      
      return context;
      
    } catch (error) {
      console.error(`❌ Failed to get user context for ${userId}:`, error);
      throw error;
    }
  }

  async fetchUserContext(userId) {
    try {
      // Check if MongoDB is connected
      if (mongoose.connection.readyState !== 1) {
        throw new Error('MongoDB not connected');
      }
      
      // Handle both ObjectId and string userId
      let queryUserId = userId;
      if (typeof userId === 'string' && !userId.match(/^[0-9a-fA-F]{24}$/)) {
        // If it's not a valid ObjectId, try to find by email or other field
        const userByEmail = await User.findOne({ email: userId }).maxTimeMS(5000);
        if (userByEmail) {
          queryUserId = userByEmail._id;
        } else {
          throw new Error(`Invalid userId format: ${userId}`);
        }
      }
      
      // Fetch user data with timeout
      const user = await User.findById(queryUserId).populate('preferences').maxTimeMS(5000);
      if (!user) {
        throw new Error(`User ${userId} not found`);
      }
      
      // Fetch social media accounts with timeout
      const facebookAccount = await FacebookAccount.findOne({ userId: queryUserId }).maxTimeMS(5000);
      const instagramAccount = await InstagramAccount.findOne({ userId: queryUserId }).maxTimeMS(5000);
      
      // Build comprehensive context
      const context = {
        userId: user._id,
        businessName: user.businessName || 'Unknown Business',
        domain: user.domain || 'general',
        email: user.email,
        preferences: user.preferences || {},
        brandVoice: this.extractBrandVoice(user),
        targetAudience: this.extractTargetAudience(user),
        socialMediaProfiles: {
          facebook: facebookAccount ? {
            isConnected: true,
            pageName: facebookAccount.pageName,
            pageId: facebookAccount.pageId,
            accessToken: facebookAccount.accessToken,
            permissions: facebookAccount.permissions,
          } : { isConnected: false },
          instagram: instagramAccount ? {
            isConnected: true,
            username: instagramAccount.username,
            accountId: instagramAccount.accountId,
            accessToken: instagramAccount.accessToken,
            permissions: instagramAccount.permissions,
          } : { isConnected: false },
        },
        contentPreferences: this.extractContentPreferences(user),
        postingSchedule: this.extractPostingSchedule(user),
        engagementHistory: this.extractEngagementHistory(user),
        performanceMetrics: this.extractPerformanceMetrics(user),
        metadata: {
          lastUpdated: new Date().toISOString(),
          contextVersion: '1.0',
        },
      };
      
      return context;
      
    } catch (error) {
      console.error(`❌ Failed to fetch user context:`, error);
      throw error;
    }
  }

  // ====================== CONTEXT UPDATES ======================

  async updateContext(userId, updates) {
    try {
      // Update user data
      const user = await User.findById(userId);
      if (!user) {
        throw new Error(`User ${userId} not found`);
      }
      
      // Update relevant fields
      if (updates.businessName) user.businessName = updates.businessName;
      if (updates.domain) user.domain = updates.domain;
      if (updates.preferences) user.preferences = { ...user.preferences, ...updates.preferences };
      if (updates.brandVoice) user.brandVoice = updates.brandVoice;
      if (updates.targetAudience) user.targetAudience = updates.targetAudience;
      if (updates.contentPreferences) user.contentPreferences = updates.contentPreferences;
      if (updates.postingSchedule) user.postingSchedule = updates.postingSchedule;
      
      await user.save();
      
      // Clear cache
      this.clearCachedContext(userId);
      
      return {
        success: true,
        message: 'User context updated successfully',
        updatedAt: new Date().toISOString(),
      };
      
    } catch (error) {
      console.error(`❌ Failed to update user context:`, error);
      throw error;
    }
  }

  // ====================== CONTEXT EXTRACTION ===================

  extractBrandVoice(user) {
    return {
      tone: user.brandVoice?.tone || 'professional',
      style: user.brandVoice?.style || 'informative',
      personality: user.brandVoice?.personality || 'helpful',
      values: user.brandVoice?.values || ['quality', 'innovation'],
      language: user.brandVoice?.language || 'english',
      formality: user.brandVoice?.formality || 'semi-formal',
    };
  }

  extractTargetAudience(user) {
    return {
      demographics: user.targetAudience?.demographics || {
        ageRange: '25-45',
        gender: 'all',
        location: 'global',
        income: 'middle-class',
      },
      psychographics: user.targetAudience?.psychographics || {
        interests: ['technology', 'business'],
        values: ['innovation', 'quality'],
        lifestyle: 'professional',
      },
      painPoints: user.targetAudience?.painPoints || [
        'staying updated with trends',
        'finding relevant information',
      ],
      contentPreferences: user.targetAudience?.contentPreferences || {
        formats: ['text', 'images', 'videos'],
        topics: ['industry insights', 'trends'],
        frequency: 'daily',
      },
    };
  }

  extractContentPreferences(user) {
    return {
      formats: user.contentPreferences?.formats || ['text', 'images'],
      topics: user.contentPreferences?.topics || ['industry trends'],
      tone: user.contentPreferences?.tone || 'professional',
      length: user.contentPreferences?.length || 'medium',
      frequency: user.contentPreferences?.frequency || 'daily',
      platforms: user.contentPreferences?.platforms || ['facebook', 'instagram'],
      hashtags: user.contentPreferences?.hashtags || true,
      callToAction: user.contentPreferences?.callToAction || true,
    };
  }

  extractPostingSchedule(user) {
    return {
      frequency: user.postingSchedule?.frequency || 'daily',
      times: user.postingSchedule?.times || ['9:00', '13:00', '17:00'],
      days: user.postingSchedule?.days || ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      platforms: user.postingSchedule?.platforms || {
        facebook: { enabled: true, times: ['9:00', '17:00'] },
        instagram: { enabled: true, times: ['13:00'] },
        linkedin: { enabled: false, times: [] },
      },
    };
  }

  extractEngagementHistory(user) {
    return {
      averageEngagement: user.engagementHistory?.averageEngagement || 0.05,
      bestPerformingContent: user.engagementHistory?.bestPerformingContent || [],
      engagementTrends: user.engagementHistory?.engagementTrends || [],
      audienceGrowth: user.engagementHistory?.audienceGrowth || 0,
      lastUpdated: user.engagementHistory?.lastUpdated || new Date().toISOString(),
    };
  }

  extractPerformanceMetrics(user) {
    return {
      reach: user.performanceMetrics?.reach || 0,
      impressions: user.performanceMetrics?.impressions || 0,
      clicks: user.performanceMetrics?.clicks || 0,
      conversions: user.performanceMetrics?.conversions || 0,
      costPerClick: user.performanceMetrics?.costPerClick || 0,
      returnOnInvestment: user.performanceMetrics?.returnOnInvestment || 0,
      lastUpdated: user.performanceMetrics?.lastUpdated || new Date().toISOString(),
    };
  }

  // ====================== CACHE MANAGEMENT ====================

  getCachedContext(userId) {
    const cached = this.contextCache.get(userId);
    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      return cached.context;
    }
    return null;
  }

  cacheContext(userId, context) {
    this.contextCache.set(userId, {
      context,
      timestamp: Date.now(),
    });
  }

  clearCachedContext(userId) {
    this.contextCache.delete(userId);
  }

  clearAllCache() {
    this.contextCache.clear();
  }

  // ====================== CONTEXT VALIDATION ==================

  validateContext(context) {
    const requiredFields = ['userId', 'businessName', 'domain'];
    const missingFields = requiredFields.filter(field => !context[field]);
    
    if (missingFields.length > 0) {
      throw new Error(`Missing required context fields: ${missingFields.join(', ')}`);
    }
    
    return true;
  }

  // ====================== CONTEXT ENRICHMENT ==================

  async enrichContext(userId, additionalData) {
    try {
      const context = await this.getContext({ userId });
      
      // Add additional data
      const enrichedContext = {
        ...context,
        ...additionalData,
        metadata: {
          ...context.metadata,
          enrichedAt: new Date().toISOString(),
          enrichmentData: Object.keys(additionalData),
        },
      };
      
      // Cache enriched context
      this.cacheContext(userId, enrichedContext);
      
      return enrichedContext;
      
    } catch (error) {
      console.error(`❌ Failed to enrich context:`, error);
      throw error;
    }
  }

  // ====================== CONTEXT ANALYTICS ===================

  async getContextAnalytics(userId) {
    try {
      const context = await this.getContext({ userId });
      
      return {
        userId,
        contextCompleteness: this.calculateContextCompleteness(context),
        socialMediaConnectivity: this.calculateSocialMediaConnectivity(context),
        contentPreferences: this.analyzeContentPreferences(context),
        engagementPotential: this.analyzeEngagementPotential(context),
        recommendations: this.generateContextRecommendations(context),
        lastUpdated: context.metadata.lastUpdated,
      };
      
    } catch (error) {
      console.error(`❌ Failed to get context analytics:`, error);
      throw error;
    }
  }

  calculateContextCompleteness(context) {
    const fields = [
      'businessName', 'domain', 'brandVoice', 'targetAudience',
      'contentPreferences', 'postingSchedule', 'socialMediaProfiles'
    ];
    
    const completedFields = fields.filter(field => {
      const value = context[field];
      return value && (typeof value === 'object' ? Object.keys(value).length > 0 : true);
    });
    
    return (completedFields.length / fields.length) * 100;
  }

  calculateSocialMediaConnectivity(context) {
    const platforms = ['facebook', 'instagram'];
    const connectedPlatforms = platforms.filter(platform => 
      context.socialMediaProfiles[platform]?.isConnected
    );
    
    return {
      connected: connectedPlatforms.length,
      total: platforms.length,
      percentage: (connectedPlatforms.length / platforms.length) * 100,
      platforms: connectedPlatforms,
    };
  }

  analyzeContentPreferences(context) {
    return {
      formatDiversity: context.contentPreferences?.formats?.length || 0,
      topicDiversity: context.contentPreferences?.topics?.length || 0,
      platformDiversity: context.contentPreferences?.platforms?.length || 0,
      preferences: context.contentPreferences,
    };
  }

  analyzeEngagementPotential(context) {
    const factors = [
      context.targetAudience?.demographics,
      context.contentPreferences?.formats,
      context.socialMediaProfiles,
    ];
    
    const score = factors.reduce((sum, factor) => {
      return sum + (factor ? 1 : 0);
    }, 0);
    
    return {
      score: (score / factors.length) * 100,
      factors: factors.map((factor, index) => ({
        name: ['demographics', 'formats', 'socialMedia'][index],
        present: !!factor,
      })),
    };
  }

  generateContextRecommendations(context) {
    const recommendations = [];
    
    if (!context.socialMediaProfiles.facebook.isConnected) {
      recommendations.push('Connect Facebook account for better content distribution');
    }
    
    if (!context.socialMediaProfiles.instagram.isConnected) {
      recommendations.push('Connect Instagram account for visual content');
    }
    
    if (!context.brandVoice || Object.keys(context.brandVoice).length === 0) {
      recommendations.push('Define brand voice for consistent content tone');
    }
    
    if (!context.targetAudience || Object.keys(context.targetAudience).length === 0) {
      recommendations.push('Define target audience for better content targeting');
    }
    
    return recommendations;
  }
}
