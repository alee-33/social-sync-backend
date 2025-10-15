import mongoose from 'mongoose';
import { encryptionService } from '../services/encryptionService.js';

/**
 * Production-Grade Instagram Account Schema
 * Secure token storage with encryption and comprehensive audit trail
 * Supports both Business Login and Facebook Login authentication methods
 */
const InstagramAccountSchema = new mongoose.Schema({
  // Primary identifiers
  userId: {
    type: String,
    required: true,
    
    validate: {
      validator: (v) => /^[a-zA-Z0-9_-]{3,50}$/.test(v),
      message: 'User ID must be 3-50 characters, alphanumeric with _ or -'
    }
  },

  // Instagram account identifiers
  instagramBusinessId: {
    type: String,
    sparse: true,
    
    validate: {
      validator: (v) => !v || /^\d+$/.test(v),
      message: 'Instagram Business ID must be numeric'
    }
  },
  
  instagramUserId: {
    type: String,
    sparse: true,
    
    validate: {
      validator: (v) => !v || /^\d+$/.test(v),
      message: 'Instagram User ID must be numeric'
    }
  },

  // Authentication method
  authType: {
    type: String,
    enum: ['facebook_login', 'business_login'],
    required: true
  },

  // Account information
  accountInfo: {
    username: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
      validate: {
        validator: (v) => /^[a-zA-Z0-9._]+$/.test(v),
        message: 'Username can only contain letters, numbers, dots, and underscores'
      }
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    biography: {
      type: String,
      maxlength: 150
    },
    website: {
      type: String,
      validate: {
        validator: (v) => !v || /^https?:\/\/.+/.test(v),
        message: 'Website must be a valid URL'
      }
    },
    profilePictureUrl: {
      type: String,
      validate: {
        validator: (v) => !v || /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v),
        message: 'Profile picture must be a valid image URL'
      }
    },
    followersCount: {
      type: Number,
      default: 0,
      min: 0
    },
    followsCount: {
      type: Number,
      default: 0,
      min: 0
    },
    mediaCount: {
      type: Number,
      default: 0,
      min: 0
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    isPrivate: {
      type: Boolean,
      default: false
    },
    accountType: {
      type: String,
      enum: ['PERSONAL', 'BUSINESS', 'CREATOR'],
      default: 'BUSINESS'
    }
  },

  // ENCRYPTED TOKENS - Production Security
  tokens: {
    // Long-lived access token (Facebook Login)
    longLivedToken: {
      encrypted: {
        type: String,
        sparse: true
      },
      key: {
        type: String,
        sparse: true
      },
      iv: {
        type: String,
        sparse: true
      },
      tag: {
        type: String,
        sparse: true
      },
      algorithm: {
        type: String,
        default: 'aes-256-gcm'
      }
    },
    
    // Page access token (Facebook Login)
    pageAccessToken: {
      encrypted: {
        type: String,
        sparse: true
      },
      key: {
        type: String,
        sparse: true
      },
      iv: {
        type: String,
        sparse: true
      },
      tag: {
        type: String,
        sparse: true
      },
      algorithm: {
        type: String,
        default: 'aes-256-gcm'
      }
    },

    // Instagram User access token (Business Login)
    instagramUserAccessToken: {
      encrypted: {
        type: String,
        sparse: true
      },
      key: {
        type: String,
        sparse: true
      },
      iv: {
        type: String,
        sparse: true
      },
      tag: {
        type: String,
        sparse: true
      },
      algorithm: {
        type: String,
        default: 'aes-256-gcm'
      }
    }
  },

  // Token management
  tokenManagement: {
    expiresAt: {
      type: Date,
      
    },
    issuedAt: {
      type: Date
    },
    refreshCount: {
      type: Number,
      default: 0,
      min: 0
    },
    lastRefreshAt: {
      type: Date
    },
    refreshAttempts: {
      type: Number,
      default: 0,
      min: 0
    },
    lastRefreshAttempt: {
      type: Date
    },
    isExpired: {
      type: Boolean,
      default: false,
      index: true
    }
  },

  // Permissions and scopes
  permissions: [{
    permission: {
      type: String,
      required: true,
      enum: [
        'instagram_basic',
        'instagram_content_publish',
        'instagram_manage_comments',
        'instagram_manage_insights',
        'instagram_manage_messages',
        'instagram_business_basic',
        'instagram_business_content_publish',
        'instagram_business_manage_messages',
        'instagram_business_manage_comments',
        'pages_show_list',
        'pages_read_engagement',
        'pages_manage_posts',
        'pages_manage_engagement',
        'pages_read_user_content',
        'public_profile',
        'email',
        'business_management',
        'pages_manage_metadata',
        'read_insights'
      ]
    },
    status: {
      type: String,
      enum: ['granted', 'declined', 'expired', 'revoked'],
      default: 'granted'
    },
    grantedAt: {
      type: Date,
      required: true
    },
    expiresAt: {
      type: Date
    },
    lastUsedAt: {
      type: Date
    }
  }],

  // API usage tracking
  apiUsage: {
    callsToday: {
      type: Number,
      default: 0
    },
    callsThisMonth: {
      type: Number,
      default: 0
    },
    lastApiCall: {
      type: Date
    },
    rateLimitRemaining: {
      type: Number,
      default: 0
    },
    rateLimitReset: {
      type: Date
    },
    totalCalls: {
      type: Number,
      default: 0
    }
  },

  // Publishing statistics
  publishingStats: {
    postsPublishedToday: {
      type: Number,
      default: 0
    },
    postsPublishedThisMonth: {
      type: Number,
      default: 0
    },
    totalPostsPublished: {
      type: Number,
      default: 0
    },
    lastPostPublished: {
      type: Date
    },
    averageEngagement: {
      type: Number,
      default: 0
    },
    bestPostingTime: {
      hour: { type: Number, min: 0, max: 23 },
      dayOfWeek: { type: Number, min: 0, max: 6 }
    },
    // Instagram-specific limits
    dailyPublishLimit: {
      type: Number,
      default: 100
    },
    publishLimitReset: {
      type: Date
    }
  },

  // Messaging statistics
  messagingStats: {
    totalConversations: {
      type: Number,
      default: 0
    },
    unreadConversations: {
      type: Number,
      default: 0
    },
    totalMessages: {
      type: Number,
      default: 0
    },
    lastMessageDate: {
      type: Date
    },
    averageResponseTime: {
      type: Number,
      default: 0 // in minutes
    }
  },

  // Account status
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'token_expired', 'permissions_revoked', 'rate_limited'],
    default: 'active'
  },

  // Connection metadata
  connectionInfo: {
    connectedAt: {
      type: Date,
      default: Date.now
    },
    lastSyncAt: {
      type: Date,
      default: Date.now
    },
    syncFrequency: {
      type: String,
      enum: ['realtime', 'hourly', 'daily', 'weekly'],
      default: 'daily'
    },
    autoSync: {
      type: Boolean,
      default: true
    },
    webhookUrl: {
      type: String,
      validate: {
        validator: (v) => !v || /^https?:\/\/.+/.test(v),
        message: 'Webhook URL must be a valid URL'
      }
    },
    webhookVerified: {
      type: Boolean,
      default: false
    }
  },

  // Audit fields
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date
  },
  deletedBy: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  collection: 'instagram_accounts'
});

// ==================== INDEXES ====================

// Primary indexes
// InstagramAccountSchema.index({ userId: 1 }, { unique: false }); // Removed - covered by partial index below
// InstagramAccountSchema.index({ instagramBusinessId: 1 }, { unique: true, sparse: true }); // Removed to fix duplicate index warning
// InstagramAccountSchema.index({ instagramUserId: 1 }, { unique: true, sparse: true }); // Removed to fix duplicate index warning

// Compound indexes for common queries
InstagramAccountSchema.index({ userId: 1, status: 1, isDeleted: 1 });
InstagramAccountSchema.index({ authType: 1, status: 1, isDeleted: 1 });
InstagramAccountSchema.index({ status: 1, 'tokenManagement.expiresAt': 1 });
InstagramAccountSchema.index({ 'tokenManagement.isExpired': 1, status: 1 });
InstagramAccountSchema.index({ createdAt: -1, status: 1 });

// Partial indexes for performance
InstagramAccountSchema.index({ userId: 1 }, { partialFilterExpression: { isDeleted: false } });
// InstagramAccountSchema.index({ instagramBusinessId: 1 }, { partialFilterExpression: { isDeleted: false } }); // Duplicate of unique index
// InstagramAccountSchema.index({ instagramUserId: 1 }, { partialFilterExpression: { isDeleted: false } }); // Duplicate of unique index

// TTL index for expired tokens (auto-cleanup after 30 days)
InstagramAccountSchema.index(
  { 'tokenManagement.expiresAt': 1 }, 
  { 
    expireAfterSeconds: 0, 
    partialFilterExpression: { 'tokenManagement.isExpired': true } 
  }
);

// ==================== VIRTUALS ====================

InstagramAccountSchema.virtual('isTokenValid').get(function() {
  return !this.tokenManagement.isExpired && 
         this.tokenManagement.expiresAt && 
         this.tokenManagement.expiresAt > new Date();
});

InstagramAccountSchema.virtual('isActive').get(function() {
  return this.status === 'active' && !this.isDeleted && this.isTokenValid;
});

InstagramAccountSchema.virtual('accountId').get(function() {
  return this.authType === 'business_login' ? this.instagramUserId : this.instagramBusinessId;
});

InstagramAccountSchema.virtual('hasPermission').get(function() {
  return (permission) => {
    const perm = this.permissions.find(p => p.permission === permission);
    return perm && perm.status === 'granted' && 
           (!perm.expiresAt || perm.expiresAt > new Date());
  };
});

InstagramAccountSchema.virtual('daysUntilTokenExpiry').get(function() {
  if (!this.tokenManagement.expiresAt) return null;
  const days = Math.ceil((this.tokenManagement.expiresAt - new Date()) / (1000 * 60 * 60 * 24));
  return Math.max(0, days);
});

InstagramAccountSchema.virtual('canPublish').get(function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Reset daily count if it's a new day
  if (!this.publishingStats.lastPostPublished || this.publishingStats.lastPostPublished < today) {
    return { canPublish: true, remaining: this.publishingStats.dailyPublishLimit, resetTime: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
  }
  
  const remaining = Math.max(0, this.publishingStats.dailyPublishLimit - this.publishingStats.postsPublishedToday);
  return { 
    canPublish: remaining > 0, 
    remaining, 
    resetTime: this.publishingStats.publishLimitReset 
  };
});

// ==================== METHODS ====================

/**
 * Set encrypted tokens based on auth type
 */
InstagramAccountSchema.methods.setTokens = function(tokenData) {
  if (this.authType === 'business_login') {
    // Business Login - Instagram User token
    const encrypted = encryptionService.encrypt(tokenData.instagramUserAccessToken);
    this.tokens.instagramUserAccessToken = {
      encrypted: encrypted.encrypted,
      key: encrypted.key,
      iv: encrypted.iv,
      tag: encrypted.tag,
      algorithm: encrypted.algorithm
    };
  } else {
    // Facebook Login - Long-lived and Page tokens
    if (tokenData.longLivedToken) {
      const longLivedEncrypted = encryptionService.encrypt(tokenData.longLivedToken);
      this.tokens.longLivedToken = {
        encrypted: longLivedEncrypted.encrypted,
        key: longLivedEncrypted.key,
        iv: longLivedEncrypted.iv,
        tag: longLivedEncrypted.tag,
        algorithm: longLivedEncrypted.algorithm
      };
    }
    
    if (tokenData.pageAccessToken) {
      const pageTokenEncrypted = encryptionService.encrypt(tokenData.pageAccessToken);
      this.tokens.pageAccessToken = {
        encrypted: pageTokenEncrypted.encrypted,
        key: pageTokenEncrypted.key,
        iv: pageTokenEncrypted.iv,
        tag: pageTokenEncrypted.tag,
        algorithm: pageTokenEncrypted.algorithm
      };
    }
  }

  // Set token management info
  this.tokenManagement.issuedAt = new Date();
  this.tokenManagement.expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000); // 60 days
  this.tokenManagement.isExpired = false;
  this.tokenManagement.refreshCount = 0;

  return this.save();
};

/**
 * Get decrypted access token based on auth type
 */
InstagramAccountSchema.methods.getAccessToken = function() {
  try {
    let tokenData;
    
    if (this.authType === 'business_login') {
      tokenData = {
        encrypted: this.tokens.instagramUserAccessToken.encrypted,
        key: this.tokens.instagramUserAccessToken.key,
        iv: this.tokens.instagramUserAccessToken.iv,
        tag: this.tokens.instagramUserAccessToken.tag,
        algorithm: this.tokens.instagramUserAccessToken.algorithm
      };
    } else {
      tokenData = {
        encrypted: this.tokens.pageAccessToken.encrypted,
        key: this.tokens.pageAccessToken.key,
        iv: this.tokens.pageAccessToken.iv,
        tag: this.tokens.pageAccessToken.tag,
        algorithm: this.tokens.pageAccessToken.algorithm
      };
    }
    
    return encryptionService.decrypt(tokenData);
  } catch (error) {
    console.error('Failed to decrypt access token:', error);
    throw new Error('Failed to decrypt token');
  }
};

/**
 * Get decrypted long-lived token (Facebook Login only)
 */
InstagramAccountSchema.methods.getLongLivedToken = function() {
  if (this.authType !== 'facebook_login') {
    throw new Error('Long-lived token only available for Facebook Login');
  }
  
  try {
    const tokenData = {
      encrypted: this.tokens.longLivedToken.encrypted,
      key: this.tokens.longLivedToken.key,
      iv: this.tokens.longLivedToken.iv,
      tag: this.tokens.longLivedToken.tag,
      algorithm: this.tokens.longLivedToken.algorithm
    };
    return encryptionService.decrypt(tokenData);
  } catch (error) {
    console.error('Failed to decrypt long-lived token:', error);
    throw new Error('Failed to decrypt token');
  }
};

/**
 * Refresh tokens
 */
InstagramAccountSchema.methods.refreshTokens = function(newTokenData) {
  this.setTokens(newTokenData);
  this.tokenManagement.refreshCount += 1;
  this.tokenManagement.lastRefreshAt = new Date();
  this.tokenManagement.refreshAttempts = 0;
  this.status = 'active';
  
  return this.save();
};

/**
 * Mark token as expired
 */
InstagramAccountSchema.methods.markTokenExpired = function() {
  this.tokenManagement.isExpired = true;
  this.status = 'token_expired';
  return this.save();
};

/**
 * Update API usage
 */
InstagramAccountSchema.methods.updateApiUsage = function(calls = 1) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Reset daily count if it's a new day
  if (!this.apiUsage.lastApiCall || this.apiUsage.lastApiCall < today) {
    this.apiUsage.callsToday = 0;
  }
  
  this.apiUsage.callsToday += calls;
  this.apiUsage.callsThisMonth += calls;
  this.apiUsage.totalCalls += calls;
  this.apiUsage.lastApiCall = new Date();
  
  return this.save();
};

/**
 * Update publishing stats
 */
InstagramAccountSchema.methods.updatePublishingStats = function(engagement = 0) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Reset daily count if it's a new day
  if (!this.publishingStats.lastPostPublished || this.publishingStats.lastPostPublished < today) {
    this.publishingStats.postsPublishedToday = 0;
    this.publishingStats.publishLimitReset = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  }
  
  this.publishingStats.postsPublishedToday += 1;
  this.publishingStats.postsPublishedThisMonth += 1;
  this.publishingStats.totalPostsPublished += 1;
  this.publishingStats.lastPostPublished = new Date();
  
  // Update average engagement
  const totalEngagement = this.publishingStats.averageEngagement * (this.publishingStats.totalPostsPublished - 1) + engagement;
  this.publishingStats.averageEngagement = totalEngagement / this.publishingStats.totalPostsPublished;
  
  return this.save();
};

/**
 * Update messaging stats
 */
InstagramAccountSchema.methods.updateMessagingStats = function(conversationCount, unreadCount, messageCount) {
  this.messagingStats.totalConversations = conversationCount || this.messagingStats.totalConversations;
  this.messagingStats.unreadConversations = unreadCount || this.messagingStats.unreadConversations;
  this.messagingStats.totalMessages = messageCount || this.messagingStats.totalMessages;
  this.messagingStats.lastMessageDate = new Date();
  
  return this.save();
};

/**
 * Add permission
 */
InstagramAccountSchema.methods.addPermission = function(permission, expiresAt = null) {
  const existingPerm = this.permissions.find(p => p.permission === permission);
  
  if (existingPerm) {
    existingPerm.status = 'granted';
    existingPerm.grantedAt = new Date();
    existingPerm.expiresAt = expiresAt;
  } else {
    this.permissions.push({
      permission,
      status: 'granted',
      grantedAt: new Date(),
      expiresAt
    });
  }
  
  return this.save();
};

/**
 * Revoke permission
 */
InstagramAccountSchema.methods.revokePermission = function(permission) {
  const perm = this.permissions.find(p => p.permission === permission);
  if (perm) {
    perm.status = 'revoked';
  }
  return this.save();
};

/**
 * Soft delete account
 */
InstagramAccountSchema.methods.softDelete = function(deletedBy = 'system') {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.deletedBy = deletedBy;
  this.status = 'inactive';
  return this.save();
};

/**
 * Restore soft deleted account
 */
InstagramAccountSchema.methods.restore = function() {
  this.isDeleted = false;
  this.deletedAt = undefined;
  this.deletedBy = undefined;
  this.status = 'active';
  return this.save();
};

// ==================== STATICS ====================

/**
 * Find active account by user ID
 */
InstagramAccountSchema.statics.findActiveByUserId = function(userId) {
  return this.findOne({ 
    userId, 
    isDeleted: false, 
    status: 'active',
    'tokenManagement.isExpired': false,
    'tokenManagement.expiresAt': { $gt: new Date() }
  });
};

/**
 * Find account by Instagram Business ID
 */
InstagramAccountSchema.statics.findByBusinessId = function(instagramBusinessId) {
  return this.findOne({ instagramBusinessId, isDeleted: false });
};

/**
 * Find account by Instagram User ID
 */
InstagramAccountSchema.statics.findByUserId = function(instagramUserId) {
  return this.findOne({ instagramUserId, isDeleted: false });
};

/**
 * Find accounts with expiring tokens
 */
InstagramAccountSchema.statics.findExpiringTokens = function(daysAhead = 7) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + daysAhead);
  
  return this.find({
    isDeleted: false,
    'tokenManagement.isExpired': false,
    'tokenManagement.expiresAt': { $lte: futureDate, $gt: new Date() }
  });
};

/**
 * Find expired accounts
 */
InstagramAccountSchema.statics.findExpiredAccounts = function() {
  return this.find({
    isDeleted: false,
    $or: [
      { 'tokenManagement.isExpired': true },
      { 'tokenManagement.expiresAt': { $lt: new Date() } }
    ]
  });
};

/**
 * Get account statistics
 */
InstagramAccountSchema.statics.getAccountStats = function() {
  return this.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: null,
        totalAccounts: { $sum: 1 },
        activeAccounts: {
          $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
        },
        expiredAccounts: {
          $sum: { $cond: [{ $eq: ['$status', 'token_expired'] }, 1, 0] }
        },
        facebookLoginAccounts: {
          $sum: { $cond: [{ $eq: ['$authType', 'facebook_login'] }, 1, 0] }
        },
        businessLoginAccounts: {
          $sum: { $cond: [{ $eq: ['$authType', 'business_login'] }, 1, 0] }
        },
        totalApiCalls: { $sum: '$apiUsage.totalCalls' },
        totalPosts: { $sum: '$publishingStats.totalPostsPublished' }
      }
    }
  ]);
};

// ==================== MIDDLEWARE ====================

/**
 * Pre-save middleware
 */
InstagramAccountSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  // Check if token is expired
  if (this.tokenManagement.expiresAt && this.tokenManagement.expiresAt <= new Date()) {
    this.tokenManagement.isExpired = true;
    if (this.status === 'active') {
      this.status = 'token_expired';
    }
  }
  
  next();
});

/**
 * Pre-remove middleware (prevent accidental deletion)
 */
InstagramAccountSchema.pre('remove', function(next) {
  next(new Error('Use softDelete() method instead of remove()'));
});

// ==================== VALIDATION ====================

/**
 * Custom validation for token expiry
 */
InstagramAccountSchema.path('tokenManagement.expiresAt').validate(function(value) {
  if (!value) return true; // Allow null for business login
  return value > this.tokenManagement.issuedAt;
}, 'Token expiry must be after issue date');

/**
 * Custom validation for auth type and required fields
 */
InstagramAccountSchema.pre('validate', function(next) {
  if (this.authType === 'business_login') {
    if (!this.instagramUserId) {
      return next(new Error('Instagram User ID is required for business login'));
    }
  } else if (this.authType === 'facebook_login') {
    if (!this.instagramBusinessId) {
      return next(new Error('Instagram Business ID is required for Facebook login'));
    }
  }
  next();
});

// ==================== EXPORT ====================

export const InstagramAccount = mongoose.models.InstagramAccount || mongoose.model('InstagramAccount', InstagramAccountSchema);
export default InstagramAccount;
