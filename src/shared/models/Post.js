import mongoose from 'mongoose';

/**
 * Production-Grade Post Schema
 * Normalized post management with proper indexing and audit trail
 * Supports both Facebook and Instagram posts
 */
const PostSchema = new mongoose.Schema({
  // Primary identifiers
  userId: {
    type: String,
    required: true,
    
    validate: {
      validator: (v) => /^[a-zA-Z0-9_-]{3,50}$/.test(v),
      message: 'User ID must be 3-50 characters, alphanumeric with _ or -'
    }
  },

  // Platform information
  platform: {
    type: String,
    enum: ['facebook', 'instagram'],
    required: true
  },

  platformPostId: {
    type: String,
    required: true,
    
    validate: {
      validator: (v) => /^\d+$/.test(v),
      message: 'Platform Post ID must be numeric'
    }
  },

  // Post content
  content: {
    text: {
      type: String,
      maxlength: 2000,
      trim: true
    },
    hashtags: [{
      type: String,
      maxlength: 100,
      validate: {
        validator: (v) => /^[a-zA-Z0-9_]+$/.test(v),
        message: 'Hashtag can only contain letters, numbers, and underscores'
      }
    }],
    mentions: [{
      type: String,
      maxlength: 50,
      validate: {
        validator: (v) => /^[a-zA-Z0-9._]+$/.test(v),
        message: 'Mention can only contain letters, numbers, dots, and underscores'
      }
    }],
    links: [{
      url: {
        type: String,
        required: true,
        validate: {
          validator: (v) => /^https?:\/\/.+/.test(v),
          message: 'Link must be a valid URL'
        }
      },
      title: {
        type: String,
        maxlength: 200
      },
      description: {
        type: String,
        maxlength: 500
      }
    }]
  },

  // Media content
  media: {
    type: {
      type: String,
      enum: ['text', 'image', 'video', 'carousel', 'reel', 'story'],
      default: 'text'
    },
    items: [{
      mediaType: {
        type: String,
        enum: ['image', 'video'],
        required: true
      },
      url: {
        type: String,
        required: true,
        validate: {
          validator: (v) => /^https?:\/\/.+/.test(v),
          message: 'Media URL must be a valid URL'
        }
      },
      thumbnailUrl: {
        type: String,
        validate: {
          validator: (v) => !v || /^https?:\/\/.+/.test(v),
          message: 'Thumbnail URL must be a valid URL'
        }
      },
      altText: {
        type: String,
        maxlength: 200
      },
      caption: {
        type: String,
        maxlength: 500
      },
      duration: {
        type: Number, // in seconds
        min: 0
      },
      size: {
        width: { type: Number, min: 1 },
        height: { type: Number, min: 1 }
      },
      fileSize: {
        type: Number, // in bytes
        min: 0
      }
    }]
  },

  // Publishing information
  publishing: {
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'publishing', 'published', 'failed', 'cancelled'],
      default: 'draft',
      
    },
    publishedAt: {
      type: Date
    },
    scheduledAt: {
      type: Date
    },
    failedAt: {
      type: Date
    },
    failureReason: {
      type: String,
      maxlength: 500
    },
    retryCount: {
      type: Number,
      default: 0,
      min: 0
    },
    maxRetries: {
      type: Number,
      default: 3,
      min: 0
    }
  },

  // AI generation metadata
  aiGeneration: {
    isGenerated: {
      type: Boolean,
      default: false
    },
    prompt: {
      type: String,
      maxlength: 1000
    },
    model: {
      type: String,
      enum: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo', 'claude-3', 'custom'],
      default: 'gpt-3.5-turbo'
    },
    generationTime: {
      type: Number, // in milliseconds
      min: 0
    },
    tokensUsed: {
      type: Number,
      min: 0
    },
    cost: {
      type: Number,
      min: 0
    },
    quality: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    }
  },

  // Analytics and engagement
  analytics: {
    likes: {
      type: Number,
      default: 0,
      min: 0
    },
    comments: {
      type: Number,
      default: 0,
      min: 0
    },
    shares: {
      type: Number,
      default: 0,
      min: 0
    },
    saves: {
      type: Number,
      default: 0,
      min: 0
    },
    views: {
      type: Number,
      default: 0,
      min: 0
    },
    reach: {
      type: Number,
      default: 0,
      min: 0
    },
    impressions: {
      type: Number,
      default: 0,
      min: 0
    },
    engagementRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },

  // Location information
  location: {
    name: {
      type: String,
      maxlength: 100
    },
    latitude: {
      type: Number,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      min: -180,
      max: 180
    },
    address: {
      type: String,
      maxlength: 200
    },
    city: {
      type: String,
      maxlength: 50
    },
    country: {
      type: String,
      maxlength: 50
    }
  },

  // Post settings
  settings: {
    allowComments: {
      type: Boolean,
      default: true
    },
    allowSharing: {
      type: Boolean,
      default: true
    },
    isPublic: {
      type: Boolean,
      default: true,
      index: true
    },
    isPinned: {
      type: Boolean,
      default: false,
      index: true
    },
    isSponsored: {
      type: Boolean,
      default: false,
      index: true
    },
    targetAudience: {
      type: String,
      enum: ['public', 'followers', 'custom'],
      default: 'public'
    }
  },

  // Performance tracking
  performance: {
    bestPerformingHour: {
      type: Number,
      min: 0,
      max: 23
    },
    bestPerformingDay: {
      type: Number,
      min: 0,
      max: 6
    },
    peakEngagementTime: {
      type: Date
    },
    viralScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    trendingScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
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
    default: Date.now,
    
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  collection: 'posts'
});

// ==================== INDEXES ====================

// Primary indexes
PostSchema.index({ userId: 1, platform: 1 });
PostSchema.index({ platformPostId: 1, platform: 1 }, { unique: true });

// Compound indexes for common queries
PostSchema.index({ userId: 1, 'publishing.status': 1, isDeleted: 1 });
PostSchema.index({ platform: 1, 'publishing.status': 1, 'publishing.publishedAt': -1 });
PostSchema.index({ userId: 1, 'publishing.publishedAt': -1 });
PostSchema.index({ 'publishing.scheduledAt': 1, 'publishing.status': 1 });
PostSchema.index({ 'aiGeneration.isGenerated': 1, createdAt: -1 });
PostSchema.index({ 'analytics.engagementRate': -1, 'publishing.publishedAt': -1 });

// Partial indexes for performance
PostSchema.index({ userId: 1 }, { partialFilterExpression: { isDeleted: false } });
PostSchema.index({ platformPostId: 1 }, { partialFilterExpression: { isDeleted: false } });
PostSchema.index({ 'publishing.status': 1 }, { partialFilterExpression: { isDeleted: false } });

// Text search index
PostSchema.index({
  'content.text': 'text',
  'content.hashtags': 'text',
  'content.mentions': 'text'
}, {
  weights: {
    'content.text': 10,
    'content.hashtags': 5,
    'content.mentions': 3
  }
});

// TTL index for old drafts (auto-delete after 30 days)
PostSchema.index(
  { createdAt: 1 }, 
  { 
    expireAfterSeconds: 30 * 24 * 60 * 60, // 30 days
    partialFilterExpression: { 
      'publishing.status': 'draft',
      isDeleted: false 
    } 
  }
);

// ==================== VIRTUALS ====================

PostSchema.virtual('isPublished').get(function() {
  return this.publishing.status === 'published';
});

PostSchema.virtual('isScheduled').get(function() {
  return this.publishing.status === 'scheduled';
});

PostSchema.virtual('isDraft').get(function() {
  return this.publishing.status === 'draft';
});

PostSchema.virtual('isFailed').get(function() {
  return this.publishing.status === 'failed';
});

PostSchema.virtual('totalEngagement').get(function() {
  return this.analytics.likes + this.analytics.comments + this.analytics.shares + this.analytics.saves;
});

PostSchema.virtual('canRetry').get(function() {
  return this.publishing.status === 'failed' && 
         this.publishing.retryCount < this.publishing.maxRetries;
});

PostSchema.virtual('isOverdue').get(function() {
  return this.publishing.status === 'scheduled' && 
         this.publishing.scheduledAt < new Date();
});

// ==================== METHODS ====================

/**
 * Publish the post
 */
PostSchema.methods.publish = function() {
  this.publishing.status = 'published';
  this.publishing.publishedAt = new Date();
  this.publishing.retryCount = 0;
  this.publishing.failureReason = undefined;
  return this.save();
};

/**
 * Schedule the post
 */
PostSchema.methods.schedule = function(scheduledAt) {
  if (!scheduledAt || scheduledAt <= new Date()) {
    throw new Error('Scheduled time must be in the future');
  }
  
  this.publishing.status = 'scheduled';
  this.publishing.scheduledAt = scheduledAt;
  return this.save();
};

/**
 * Mark as failed
 */
PostSchema.methods.markFailed = function(reason) {
  this.publishing.status = 'failed';
  this.publishing.failedAt = new Date();
  this.publishing.failureReason = reason;
  this.publishing.retryCount += 1;
  return this.save();
};

/**
 * Retry publishing
 */
PostSchema.methods.retry = function() {
  if (!this.canRetry) {
    throw new Error('Maximum retry attempts reached');
  }
  
  this.publishing.status = 'publishing';
  this.publishing.failureReason = undefined;
  return this.save();
};

/**
 * Update analytics
 */
PostSchema.methods.updateAnalytics = function(analyticsData) {
  const {
    likes = 0,
    comments = 0,
    shares = 0,
    saves = 0,
    views = 0,
    reach = 0,
    impressions = 0
  } = analyticsData;
  
  this.analytics.likes = likes;
  this.analytics.comments = comments;
  this.analytics.shares = shares;
  this.analytics.saves = saves;
  this.analytics.views = views;
  this.analytics.reach = reach;
  this.analytics.impressions = impressions;
  
  // Calculate engagement rate
  const totalEngagement = likes + comments + shares + saves;
  if (reach > 0) {
    this.analytics.engagementRate = (totalEngagement / reach) * 100;
  }
  
  this.analytics.lastUpdated = new Date();
  return this.save();
};

/**
 * Add hashtag
 */
PostSchema.methods.addHashtag = function(hashtag) {
  if (!hashtag.startsWith('#')) {
    hashtag = '#' + hashtag;
  }
  
  if (!this.content.hashtags.includes(hashtag)) {
    this.content.hashtags.push(hashtag);
  }
  
  return this.save();
};

/**
 * Remove hashtag
 */
PostSchema.methods.removeHashtag = function(hashtag) {
  this.content.hashtags = this.content.hashtags.filter(tag => tag !== hashtag);
  return this.save();
};

/**
 * Add mention
 */
PostSchema.methods.addMention = function(mention) {
  if (!mention.startsWith('@')) {
    mention = '@' + mention;
  }
  
  if (!this.content.mentions.includes(mention)) {
    this.content.mentions.push(mention);
  }
  
  return this.save();
};

/**
 * Soft delete post
 */
PostSchema.methods.softDelete = function(deletedBy = 'system') {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.deletedBy = deletedBy;
  this.publishing.status = 'cancelled';
  return this.save();
};

/**
 * Restore soft deleted post
 */
PostSchema.methods.restore = function() {
  this.isDeleted = false;
  this.deletedAt = undefined;
  this.deletedBy = undefined;
  this.publishing.status = 'draft';
  return this.save();
};

// ==================== STATICS ====================

/**
 * Find posts by user
 */
PostSchema.statics.findByUser = function(userId, options = {}) {
  const {
    platform = null,
    status = null,
    limit = 20,
    offset = 0,
    sortBy = 'createdAt',
    sortOrder = -1
  } = options;
  
  const query = { userId, isDeleted: false };
  
  if (platform) query.platform = platform;
  if (status) query['publishing.status'] = status;
  
  return this.find(query)
    .sort({ [sortBy]: sortOrder })
    .limit(limit)
    .skip(offset);
};

/**
 * Find scheduled posts
 */
PostSchema.statics.findScheduledPosts = function(beforeDate = new Date()) {
  return this.find({
    'publishing.status': 'scheduled',
    'publishing.scheduledAt': { $lte: beforeDate },
    isDeleted: false
  });
};

/**
 * Find failed posts that can be retried
 */
PostSchema.statics.findRetryablePosts = function() {
  return this.find({
    'publishing.status': 'failed',
    $expr: { $lt: ['$publishing.retryCount', '$publishing.maxRetries'] },
    isDeleted: false
  });
};

/**
 * Find top performing posts
 */
PostSchema.statics.findTopPosts = function(options = {}) {
  const {
    userId = null,
    platform = null,
    limit = 10,
    days = 30
  } = options;
  
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const query = {
    'publishing.status': 'published',
    'publishing.publishedAt': { $gte: startDate },
    isDeleted: false
  };
  
  if (userId) query.userId = userId;
  if (platform) query.platform = platform;
  
  return this.find(query)
    .sort({ 'analytics.engagementRate': -1 })
    .limit(limit);
};

/**
 * Search posts
 */
PostSchema.statics.searchPosts = function(searchQuery, options = {}) {
  const {
    userId = null,
    platform = null,
    limit = 20,
    offset = 0
  } = options;
  
  const query = {
    $text: { $search: searchQuery },
    isDeleted: false
  };
  
  if (userId) query.userId = userId;
  if (platform) query.platform = platform;
  
  return this.find(query, { score: { $meta: 'textScore' } })
    .sort({ score: { $meta: 'textScore' } })
    .limit(limit)
    .skip(offset);
};

/**
 * Get post statistics
 */
PostSchema.statics.getPostStats = function(userId = null) {
  const matchStage = { isDeleted: false };
  if (userId) matchStage.userId = userId;
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalPosts: { $sum: 1 },
        publishedPosts: {
          $sum: { $cond: [{ $eq: ['$publishing.status', 'published'] }, 1, 0] }
        },
        scheduledPosts: {
          $sum: { $cond: [{ $eq: ['$publishing.status', 'scheduled'] }, 1, 0] }
        },
        draftPosts: {
          $sum: { $cond: [{ $eq: ['$publishing.status', 'draft'] }, 1, 0] }
        },
        failedPosts: {
          $sum: { $cond: [{ $eq: ['$publishing.status', 'failed'] }, 1, 0] }
        },
        aiGeneratedPosts: {
          $sum: { $cond: ['$aiGeneration.isGenerated', 1, 0] }
        },
        totalEngagement: {
          $sum: {
            $add: [
              '$analytics.likes',
              '$analytics.comments',
              '$analytics.shares',
              '$analytics.saves'
            ]
          }
        },
        averageEngagementRate: { $avg: '$analytics.engagementRate' }
      }
    }
  ]);
};

// ==================== MIDDLEWARE ====================

/**
 * Pre-save middleware
 */
PostSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  // Validate scheduled time
  if (this.publishing.status === 'scheduled' && this.publishing.scheduledAt <= new Date()) {
    return next(new Error('Scheduled time must be in the future'));
  }
  
  // Auto-publish if scheduled time has passed
  if (this.publishing.status === 'scheduled' && this.publishing.scheduledAt <= new Date()) {
    this.publishing.status = 'published';
    this.publishing.publishedAt = new Date();
  }
  
  next();
});

/**
 * Pre-remove middleware (prevent accidental deletion)
 */
PostSchema.pre('remove', function(next) {
  next(new Error('Use softDelete() method instead of remove()'));
});

// ==================== VALIDATION ====================

/**
 * Custom validation for media items
 */
PostSchema.path('media.items').validate(function(items) {
  if (this.media.type === 'carousel' && items.length > 10) {
    return false;
  }
  return true;
}, 'Carousel posts cannot have more than 10 media items');

/**
 * Custom validation for scheduled posts
 */
PostSchema.path('publishing.scheduledAt').validate(function(value) {
  if (this.publishing.status === 'scheduled' && (!value || value <= new Date())) {
    return false;
  }
  return true;
}, 'Scheduled posts must have a future scheduled time');

// ==================== EXPORT ====================

export const Post = mongoose.models.Post || mongoose.model('Post', PostSchema);
export default Post;
