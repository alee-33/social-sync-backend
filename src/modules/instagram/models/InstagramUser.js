import mongoose from 'mongoose';

const InstagramUserSchema = new mongoose.Schema({
  userId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  // Authentication type: 'facebook_login' or 'business_login'
  authType: {
    type: String,
    enum: ['facebook_login', 'business_login'],
    default: 'facebook_login'
  },
  // Facebook Login fields
  longLivedToken: {
    type: String,
    sparse: true // Allow null values with unique constraint
  },
  pageAccessToken: {
    type: String,
    sparse: true
  },
  instagramBusinessId: {
    type: String,
    sparse: true
  },
  pageId: {
    type: String,
    sparse: true
  },
  // Business Login fields
  instagramUserId: {
    type: String,
    sparse: true
  },
  instagramUserAccessToken: {
    type: String,
    sparse: true
  },
  // Common fields
  username: {
    type: String
  },
  name: {
    type: String
  },
  biography: {
    type: String
  },
  website: {
    type: String
  },
  profilePictureUrl: {
    type: String
  },
  followersCount: {
    type: Number,
    default: 0
  },
  followsCount: {
    type: Number,
    default: 0
  },
  mediaCount: {
    type: Number,
    default: 0
  },
  mediaIds: [{
    type: String
  }],
  // Permissions granted
  permissions: [{
    permission: String,
    status: {
      type: String,
      enum: ['granted', 'declined'],
      default: 'granted'
    },
    grantedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Rate limiting tracking
  publishingStats: {
    dailyPublishedCount: {
      type: Number,
      default: 0
    },
    lastPublishDate: {
      type: Date
    },
    rateLimitResetDate: {
      type: Date
    }
  },
  // Messaging stats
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
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  tokenExpiresAt: {
    type: Date
  },
  lastSync: {
    type: Date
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
  timestamps: true
});

// Indexes for better performance
InstagramUserSchema.index({ userId: 1 });
InstagramUserSchema.index({ instagramBusinessId: 1 });
// Note: instagramUserId index removed to avoid duplicate index warning
InstagramUserSchema.index({ authType: 1 });
InstagramUserSchema.index({ createdAt: -1 });
InstagramUserSchema.index({ 'publishingStats.lastPublishDate': -1 });

// Virtual for getting active status
InstagramUserSchema.virtual('isTokenValid').get(function() {
  if (!this.tokenExpiresAt) return true;
  return new Date() < this.tokenExpiresAt;
});

// Virtual for getting account identifier based on auth type
InstagramUserSchema.virtual('accountId').get(function() {
  return this.authType === 'business_login' ? this.instagramUserId : this.instagramBusinessId;
});

// Virtual for getting access token based on auth type
InstagramUserSchema.virtual('accessToken').get(function() {
  return this.authType === 'business_login' ? this.instagramUserAccessToken : this.pageAccessToken;
});

// Instance method to add media ID
InstagramUserSchema.methods.addMediaId = function(mediaId) {
  if (!this.mediaIds.includes(mediaId)) {
    this.mediaIds.push(mediaId);
  }
  this.mediaCount = this.mediaIds.length;
  return this.save();
};

// Instance method to update publishing stats
InstagramUserSchema.methods.updatePublishingStats = function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Reset daily count if it's a new day
  if (!this.publishingStats.lastPublishDate || this.publishingStats.lastPublishDate < today) {
    this.publishingStats.dailyPublishedCount = 0;
    this.publishingStats.rateLimitResetDate = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  }
  
  this.publishingStats.dailyPublishedCount += 1;
  this.publishingStats.lastPublishDate = new Date();
  
  return this.save();
};

// Instance method to check if can publish
InstagramUserSchema.methods.canPublish = function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Reset daily count if it's a new day
  if (!this.publishingStats.lastPublishDate || this.publishingStats.lastPublishDate < today) {
    return { canPublish: true, remaining: 100, resetTime: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
  }
  
  const remaining = Math.max(0, 100 - this.publishingStats.dailyPublishedCount);
  return { 
    canPublish: remaining > 0, 
    remaining, 
    resetTime: this.publishingStats.rateLimitResetDate 
  };
};

// Instance method to update messaging stats
InstagramUserSchema.methods.updateMessagingStats = function(conversationCount, unreadCount, messageCount) {
  this.messagingStats.totalConversations = conversationCount || this.messagingStats.totalConversations;
  this.messagingStats.unreadConversations = unreadCount || this.messagingStats.unreadConversations;
  this.messagingStats.totalMessages = messageCount || this.messagingStats.totalMessages;
  this.messagingStats.lastMessageDate = new Date();
  
  return this.save();
};

// Instance method to add permission
InstagramUserSchema.methods.addPermission = function(permission, status = 'granted') {
  const existingPerm = this.permissions.find(p => p.permission === permission);
  if (existingPerm) {
    existingPerm.status = status;
    existingPerm.grantedAt = new Date();
  } else {
    this.permissions.push({
      permission,
      status,
      grantedAt: new Date()
    });
  }
  return this.save();
};

// Instance method to check permission
InstagramUserSchema.methods.hasPermission = function(permission) {
  const perm = this.permissions.find(p => p.permission === permission);
  return perm && perm.status === 'granted';
};

// Static method to find active user
InstagramUserSchema.statics.findActiveUser = function(userId) {
  return this.findOne({ userId, isActive: true });
};

// Static method to find by account ID
InstagramUserSchema.statics.findByAccountId = function(accountId, authType) {
  const query = { isActive: true };
  if (authType === 'business_login') {
    query.instagramUserId = accountId;
  } else {
    query.instagramBusinessId = accountId;
  }
  return this.findOne(query);
};

// Pre-save middleware to update timestamps
InstagramUserSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

export const InstagramUser = mongoose.models.InstagramUser || mongoose.model('InstagramUser', InstagramUserSchema);
