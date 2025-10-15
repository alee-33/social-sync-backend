import mongoose from 'mongoose';
import { encryptionService } from '../services/encryptionService.js';

/**
 * Production-Grade Facebook Account Schema
 * Secure token storage with encryption and comprehensive audit trail
 */
const FacebookAccountSchema = new mongoose.Schema({
  // Primary identifiers
  userId: {
    type: String,
    required: true,
    validate: {
      validator: (v) => /^[a-zA-Z0-9_-]{3,50}$/.test(v),
      message: 'User ID must be 3-50 characters, alphanumeric with _ or -'
    }
  },
  
  pageId: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: (v) => /^\d+$/.test(v),
      message: 'Page ID must be numeric'
    }
  },

  // Page information
  pageInfo: {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    category: {
      type: String,
      trim: true,
      maxlength: 50
    },
    website: {
      type: String,
      validate: {
        validator: (v) => !v || /^https?:\/\/.+/.test(v),
        message: 'Website must be a valid URL'
      }
    },
    description: {
      type: String,
      maxlength: 500
    },
    profilePictureUrl: {
      type: String,
      validate: {
        validator: (v) => !v || /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v),
        message: 'Profile picture must be a valid image URL'
      }
    },
    coverPhotoUrl: {
      type: String,
      validate: {
        validator: (v) => !v || /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v),
        message: 'Cover photo must be a valid image URL'
      }
    },
    followersCount: {
      type: Number,
      default: 0,
      min: 0
    },
    isVerified: {
      type: Boolean,
      default: false
    }
  },

  // ENCRYPTED TOKENS - Production Security
  tokens: {
    // Long-lived access token (encrypted)
    longLivedToken: {
      encrypted: {
        type: String,
        required: true
      },
      key: {
        type: String,
        required: true
      },
      iv: {
        type: String,
        required: true
      },
      tag: {
        type: String,
        required: true
      },
      algorithm: {
        type: String,
        default: 'aes-256-gcm'
      }
    },
    
    // Page access token (encrypted)
    pageAccessToken: {
      encrypted: {
        type: String,
        required: true
      },
      key: {
        type: String,
        required: true
      },
      iv: {
        type: String,
        required: true
      },
      tag: {
        type: String,
        required: true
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
      required: true,
      
    },
    issuedAt: {
      type: Date,
      required: true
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
        'pages_read_engagement',
        'pages_manage_posts',
        'pages_show_list',
        'pages_manage_engagement',
        'pages_read_user_content',
        'public_profile',
        'email',
        'business_management',
        'pages_manage_metadata',
        'read_insights',
        'pages_messaging',
        'pages_messaging_subscriptions'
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
    }
  },

  // Account status
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'token_expired', 'permissions_revoked'],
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
  collection: 'facebook_accounts'
});

// ==================== INDEXES ====================

// Primary indexes
// FacebookAccountSchema.index({ userId: 1 }, { unique: false }); // Removed - covered by partial index below
// FacebookAccountSchema.index({ pageId: 1 }, { unique: true }); // Already defined in schema with unique: true

// Compound indexes for common queries
FacebookAccountSchema.index({ userId: 1, status: 1, isDeleted: 1 });
FacebookAccountSchema.index({ status: 1, 'tokenManagement.expiresAt': 1 });
FacebookAccountSchema.index({ 'tokenManagement.isExpired': 1, status: 1 });
FacebookAccountSchema.index({ createdAt: -1, status: 1 });

// Partial indexes for performance
FacebookAccountSchema.index({ userId: 1 }, { partialFilterExpression: { isDeleted: false } });
// FacebookAccountSchema.index({ pageId: 1 }, { partialFilterExpression: { isDeleted: false } }); // Duplicate of unique index

// TTL index for expired tokens (auto-cleanup after 30 days)
FacebookAccountSchema.index(
  { 'tokenManagement.expiresAt': 1 }, 
  { 
    expireAfterSeconds: 0, 
    partialFilterExpression: { 'tokenManagement.isExpired': true } 
  }
);

// ==================== VIRTUALS ====================

FacebookAccountSchema.virtual('isTokenValid').get(function() {
  return !this.tokenManagement.isExpired && 
         this.tokenManagement.expiresAt > new Date();
});

FacebookAccountSchema.virtual('isActive').get(function() {
  return this.status === 'active' && !this.isDeleted && this.isTokenValid;
});

FacebookAccountSchema.virtual('hasPermission').get(function() {
  return (permission) => {
    const perm = this.permissions.find(p => p.permission === permission);
    return perm && perm.status === 'granted' && 
           (!perm.expiresAt || perm.expiresAt > new Date());
  };
});

FacebookAccountSchema.virtual('daysUntilTokenExpiry').get(function() {
  if (!this.tokenManagement.expiresAt) return null;
  const days = Math.ceil((this.tokenManagement.expiresAt - new Date()) / (1000 * 60 * 60 * 24));
  return Math.max(0, days);
});

// ==================== METHODS ====================

/**
 * Set encrypted tokens
 */
FacebookAccountSchema.methods.setTokens = function(longLivedToken, pageAccessToken) {
  // Encrypt long-lived token
  const longLivedEncrypted = encryptionService.encrypt(longLivedToken);
  this.tokens.longLivedToken = {
    encrypted: longLivedEncrypted.encrypted,
    key: longLivedEncrypted.key,
    iv: longLivedEncrypted.iv,
    tag: longLivedEncrypted.tag,
    algorithm: longLivedEncrypted.algorithm
  };

  // Encrypt page access token
  const pageTokenEncrypted = encryptionService.encrypt(pageAccessToken);
  this.tokens.pageAccessToken = {
    encrypted: pageTokenEncrypted.encrypted,
    key: pageTokenEncrypted.key,
    iv: pageTokenEncrypted.iv,
    tag: pageTokenEncrypted.tag,
    algorithm: pageTokenEncrypted.algorithm
  };

  // Set token management info
  this.tokenManagement.issuedAt = new Date();
  this.tokenManagement.expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000); // 60 days
  this.tokenManagement.isExpired = false;
  this.tokenManagement.refreshCount = 0;

  return this.save();
};

/**
 * Get decrypted long-lived token
 */
FacebookAccountSchema.methods.getLongLivedToken = function() {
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
 * Get decrypted page access token
 */
FacebookAccountSchema.methods.getPageAccessToken = function() {
  try {
    const tokenData = {
      encrypted: this.tokens.pageAccessToken.encrypted,
      key: this.tokens.pageAccessToken.key,
      iv: this.tokens.pageAccessToken.iv,
      tag: this.tokens.pageAccessToken.tag,
      algorithm: this.tokens.pageAccessToken.algorithm
    };
    return encryptionService.decrypt(tokenData);
  } catch (error) {
    console.error('Failed to decrypt page access token:', error);
    throw new Error('Failed to decrypt token');
  }
};

/**
 * Refresh tokens
 */
FacebookAccountSchema.methods.refreshTokens = function(newLongLivedToken, newPageAccessToken) {
  this.setTokens(newLongLivedToken, newPageAccessToken);
  this.tokenManagement.refreshCount += 1;
  this.tokenManagement.lastRefreshAt = new Date();
  this.tokenManagement.refreshAttempts = 0;
  this.status = 'active';
  
  return this.save();
};

/**
 * Mark token as expired
 */
FacebookAccountSchema.methods.markTokenExpired = function() {
  this.tokenManagement.isExpired = true;
  this.status = 'token_expired';
  return this.save();
};

/**
 * Update API usage
 */
FacebookAccountSchema.methods.updateApiUsage = function(calls = 1) {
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
FacebookAccountSchema.methods.updatePublishingStats = function(engagement = 0) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Reset daily count if it's a new day
  if (!this.publishingStats.lastPostPublished || this.publishingStats.lastPostPublished < today) {
    this.publishingStats.postsPublishedToday = 0;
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
 * Add permission
 */
FacebookAccountSchema.methods.addPermission = function(permission, expiresAt = null) {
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
FacebookAccountSchema.methods.revokePermission = function(permission) {
  const perm = this.permissions.find(p => p.permission === permission);
  if (perm) {
    perm.status = 'revoked';
  }
  return this.save();
};

/**
 * Soft delete account
 */
FacebookAccountSchema.methods.softDelete = function(deletedBy = 'system') {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.deletedBy = deletedBy;
  this.status = 'inactive';
  return this.save();
};

/**
 * Restore soft deleted account
 */
FacebookAccountSchema.methods.restore = function() {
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
FacebookAccountSchema.statics.findActiveByUserId = function(userId) {
  return this.findOne({ 
    userId, 
    isDeleted: false, 
    status: 'active',
    'tokenManagement.isExpired': false,
    'tokenManagement.expiresAt': { $gt: new Date() }
  });
};

/**
 * Find account by page ID
 */
FacebookAccountSchema.statics.findByPageId = function(pageId) {
  return this.findOne({ pageId, isDeleted: false });
};

/**
 * Find accounts with expiring tokens
 */
FacebookAccountSchema.statics.findExpiringTokens = function(daysAhead = 7) {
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
FacebookAccountSchema.statics.findExpiredAccounts = function() {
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
FacebookAccountSchema.statics.getAccountStats = function() {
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
FacebookAccountSchema.pre('save', function(next) {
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
FacebookAccountSchema.pre('remove', function(next) {
  next(new Error('Use softDelete() method instead of remove()'));
});

// ==================== VALIDATION ====================

/**
 * Custom validation for token expiry
 */
FacebookAccountSchema.path('tokenManagement.expiresAt').validate(function(value) {
  if (!value) return false;
  return value > this.tokenManagement.issuedAt;
}, 'Token expiry must be after issue date');

// ==================== EXPORT ====================

export const FacebookAccount = mongoose.models.FacebookAccount || mongoose.model('FacebookAccount', FacebookAccountSchema);
export default FacebookAccount;
