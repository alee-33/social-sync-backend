import mongoose from 'mongoose';

/**
 * Production-Grade Comment Schema
 * Comprehensive comment management with moderation capabilities
 * Supports both Facebook and Instagram comments
 */
const CommentSchema = new mongoose.Schema({
  // Primary identifiers
  userId: {
    type: String,
    required: true,
    
    validate: {
      validator: (v) => /^[a-zA-Z0-9_-]{3,50}$/.test(v),
      message: 'User ID must be 3-50 characters, alphanumeric with _ or -'
    }
  },

  // Post reference
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true,
    
  },

  // Platform information
  platform: {
    type: String,
    enum: ['facebook', 'instagram'],
    required: true
  },

  platformCommentId: {
    type: String,
    required: true,
    validate: {
      validator: (v) => /^\d+$/.test(v),
      message: 'Platform Comment ID must be numeric'
    }
  },

  // Parent comment (for replies)
  parentCommentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  },

  // Comment content
  content: {
    text: {
      type: String,
      required: true,
      maxlength: 1000,
      trim: true
    },
    language: {
      type: String,
      default: 'en',
      maxlength: 5
    },
    sentiment: {
      type: String,
      enum: ['positive', 'negative', 'neutral', 'unknown'],
      default: 'unknown'
    },
    sentimentScore: {
      type: Number,
      min: -1,
      max: 1,
      default: 0
    },
    isSpam: {
      type: Boolean,
      default: false
    },
    spamScore: {
      type: Number,
      min: 0,
      max: 1,
      default: 0
    }
  },

  // Author information
  author: {
    id: {
      type: String,
      required: true
    },
    username: {
      type: String,
      required: true,
      maxlength: 50,
      trim: true
    },
    displayName: {
      type: String,
      maxlength: 100,
      trim: true
    },
    profilePictureUrl: {
      type: String,
      validate: {
        validator: (v) => !v || /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v),
        message: 'Profile picture must be a valid image URL'
      }
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    isBusiness: {
      type: Boolean,
      default: false
    }
  },

  // Engagement metrics
  engagement: {
    likes: {
      type: Number,
      default: 0,
      min: 0
    },
    replies: {
      type: Number,
      default: 0,
      min: 0
    },
    shares: {
      type: Number,
      default: 0,
      min: 0
    },
    reactions: {
      like: { type: Number, default: 0, min: 0 },
      love: { type: Number, default: 0, min: 0 },
      laugh: { type: Number, default: 0, min: 0 },
      wow: { type: Number, default: 0, min: 0 },
      sad: { type: Number, default: 0, min: 0 },
      angry: { type: Number, default: 0, min: 0 }
    },
    lastEngagementUpdate: {
      type: Date,
      default: Date.now
    }
  },

  // Moderation
  moderation: {
    status: {
      type: String,
      enum: ['visible', 'hidden', 'deleted', 'pending_review', 'approved', 'rejected'],
      default: 'visible',
      
    },
    reason: {
      type: String,
      enum: [
        'spam',
        'inappropriate',
        'harassment',
        'hate_speech',
        'violence',
        'nudity',
        'copyright',
        'fake_news',
        'off_topic',
        'duplicate',
        'manual_hide',
        'user_request',
        'automated_filter'
      ]
    },
    moderatedBy: {
      type: String,
      enum: ['system', 'admin', 'moderator', 'user', 'ai']
    },
    moderatedAt: {
      type: Date
    },
    moderationNotes: {
      type: String,
      maxlength: 500
    },
    appealStatus: {
      type: String,
      enum: ['none', 'pending', 'approved', 'rejected'],
      default: 'none'
    },
    appealDate: {
      type: Date
    }
  },

  // Response management
  response: {
    hasResponse: {
      type: Boolean,
      default: false
    },
    responseText: {
      type: String,
      maxlength: 1000
    },
    responseType: {
      type: String,
      enum: ['public_reply', 'private_message', 'auto_reply', 'template_reply'],
      default: 'public_reply'
    },
    respondedBy: {
      type: String
    },
    respondedAt: {
      type: Date
    },
    responseTime: {
      type: Number, // in minutes
      min: 0
    },
    isAutoResponse: {
      type: Boolean,
      default: false
    }
  },

  // AI analysis
  aiAnalysis: {
    isAnalyzed: {
      type: Boolean,
      default: false
    },
    analyzedAt: {
      type: Date
    },
    analysisModel: {
      type: String,
      enum: ['gpt-3.5-turbo', 'gpt-4', 'claude-3', 'custom', 'sentiment-api']
    },
    topics: [{
      topic: {
        type: String,
        maxlength: 50
      },
      confidence: {
        type: Number,
        min: 0,
        max: 1
      }
    }],
    entities: [{
      entity: {
        type: String,
        maxlength: 100
      },
      type: {
        type: String,
        enum: ['person', 'organization', 'location', 'product', 'brand', 'hashtag', 'mention']
      },
      confidence: {
        type: Number,
        min: 0,
        max: 1
      }
    }],
    intent: {
      type: String,
      enum: ['question', 'complaint', 'compliment', 'request', 'spam', 'general'],
      default: 'general'
    },
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'low'
    }
  },

  // Quality metrics
  quality: {
    readabilityScore: {
      type: Number,
      min: 0,
      max: 100
    },
    grammarScore: {
      type: Number,
      min: 0,
      max: 100
    },
    relevanceScore: {
      type: Number,
      min: 0,
      max: 100
    },
    engagementScore: {
      type: Number,
      min: 0,
      max: 100
    },
    overallScore: {
      type: Number,
      min: 0,
      max: 100
    }
  },

  // Flags and reports
  flags: [{
    type: {
      type: String,
      enum: [
        'spam',
        'inappropriate',
        'harassment',
        'hate_speech',
        'violence',
        'nudity',
        'copyright',
        'fake_news',
        'off_topic',
        'duplicate',
        'other'
      ],
      required: true
    },
    reportedBy: {
      type: String,
      required: true
    },
    reportedAt: {
      type: Date,
      default: Date.now
    },
    description: {
      type: String,
      maxlength: 500
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'resolved', 'dismissed'],
      default: 'pending'
    }
  }],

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
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  collection: 'comments'
});

// ==================== INDEXES ====================

// Primary indexes
CommentSchema.index({ userId: 1, platform: 1 });
CommentSchema.index({ postId: 1, platform: 1 });
CommentSchema.index({ platformCommentId: 1, platform: 1 }, { unique: true });

// Compound indexes for common queries
CommentSchema.index({ postId: 1, 'moderation.status': 1, isDeleted: 1 });
CommentSchema.index({ userId: 1, 'moderation.status': 1, isDeleted: 1 });
CommentSchema.index({ platform: 1, 'moderation.status': 1, createdAt: -1 });
CommentSchema.index({ 'content.sentiment': 1, 'moderation.status': 1 });
CommentSchema.index({ 'content.isSpam': 1, 'moderation.status': 1 });
CommentSchema.index({ 'response.hasResponse': 1, 'response.respondedAt': -1 });

// Partial indexes for performance
CommentSchema.index({ postId: 1 }, { partialFilterExpression: { isDeleted: false } });
CommentSchema.index({ userId: 1 }, { partialFilterExpression: { isDeleted: false } });
CommentSchema.index({ 'moderation.status': 1 }, { partialFilterExpression: { isDeleted: false } });

// Text search index
CommentSchema.index({
  'content.text': 'text',
  'author.username': 'text',
  'author.displayName': 'text'
}, {
  weights: {
    'content.text': 10,
    'author.username': 5,
    'author.displayName': 3
  }
});

// TTL index for old deleted comments (auto-cleanup after 1 year)
CommentSchema.index(
  { deletedAt: 1 }, 
  { 
    expireAfterSeconds: 365 * 24 * 60 * 60, // 1 year
    partialFilterExpression: { isDeleted: true } 
  }
);

// ==================== VIRTUALS ====================

CommentSchema.virtual('isVisible').get(function() {
  return this.moderation.status === 'visible' && !this.isDeleted;
});

CommentSchema.virtual('isHidden').get(function() {
  return this.moderation.status === 'hidden' && !this.isDeleted;
});

CommentSchema.virtual('isSoftDeleted').get(function() {
  return this.moderation.status === 'deleted' || this.isDeleted;
});

CommentSchema.virtual('isReply').get(function() {
  return !!this.parentCommentId;
});

CommentSchema.virtual('totalReactions').get(function() {
  const reactions = this.engagement.reactions;
  return reactions.like + reactions.love + reactions.laugh + 
         reactions.wow + reactions.sad + reactions.angry;
});

CommentSchema.virtual('needsResponse').get(function() {
  return !this.response.hasResponse && 
         this.moderation.status === 'visible' &&
         this.content.sentiment !== 'spam' &&
         this.content.isSpam === false;
});

CommentSchema.virtual('isUrgent').get(function() {
  return this.aiAnalysis.urgency === 'high' || this.aiAnalysis.urgency === 'critical';
});

// ==================== METHODS ====================

/**
 * Hide comment
 */
CommentSchema.methods.hide = function(reason, moderatedBy = 'system', notes = '') {
  this.moderation.status = 'hidden';
  this.moderation.reason = reason;
  this.moderation.moderatedBy = moderatedBy;
  this.moderation.moderatedAt = new Date();
  this.moderation.moderationNotes = notes;
  return this.save();
};

/**
 * Show comment
 */
CommentSchema.methods.show = function(moderatedBy = 'system', notes = '') {
  this.moderation.status = 'visible';
  this.moderation.reason = undefined;
  this.moderation.moderatedBy = moderatedBy;
  this.moderation.moderatedAt = new Date();
  this.moderation.moderationNotes = notes;
  return this.save();
};

/**
 * Delete comment
 */
CommentSchema.methods.delete = function(reason, deletedBy = 'system', notes = '') {
  this.moderation.status = 'deleted';
  this.moderation.reason = reason;
  this.moderation.moderatedBy = deletedBy;
  this.moderation.moderatedAt = new Date();
  this.moderation.moderationNotes = notes;
  return this.save();
};

/**
 * Soft delete comment
 */
CommentSchema.methods.softDelete = function(deletedBy = 'system') {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.deletedBy = deletedBy;
  this.moderation.status = 'deleted';
  return this.save();
};

/**
 * Restore soft deleted comment
 */
CommentSchema.methods.restore = function() {
  this.isDeleted = false;
  this.deletedAt = undefined;
  this.deletedBy = undefined;
  this.moderation.status = 'visible';
  return this.save();
};

/**
 * Add response
 */
CommentSchema.methods.addResponse = function(responseText, responseType = 'public_reply', respondedBy = 'system') {
  this.response.hasResponse = true;
  this.response.responseText = responseText;
  this.response.responseType = responseType;
  this.response.respondedBy = respondedBy;
  this.response.respondedAt = new Date();
  
  // Calculate response time
  const responseTime = Math.floor((new Date() - this.createdAt) / (1000 * 60)); // in minutes
  this.response.responseTime = responseTime;
  
  return this.save();
};

/**
 * Update engagement
 */
CommentSchema.methods.updateEngagement = function(engagementData) {
  const {
    likes = 0,
    replies = 0,
    shares = 0,
    reactions = {}
  } = engagementData;
  
  this.engagement.likes = likes;
  this.engagement.replies = replies;
  this.engagement.shares = shares;
  
  if (reactions) {
    Object.keys(reactions).forEach(reaction => {
      if (this.engagement.reactions[reaction] !== undefined) {
        this.engagement.reactions[reaction] = reactions[reaction];
      }
    });
  }
  
  this.engagement.lastEngagementUpdate = new Date();
  return this.save();
};

/**
 * Flag comment
 */
CommentSchema.methods.flag = function(flagType, reportedBy, description = '') {
  this.flags.push({
    type: flagType,
    reportedBy,
    reportedAt: new Date(),
    description,
    status: 'pending'
  });
  return this.save();
};

/**
 * Update AI analysis
 */
CommentSchema.methods.updateAIAnalysis = function(analysisData) {
  const {
    sentiment = 'unknown',
    sentimentScore = 0,
    isSpam = false,
    spamScore = 0,
    topics = [],
    entities = [],
    intent = 'general',
    urgency = 'low',
    model = 'gpt-3.5-turbo'
  } = analysisData;
  
  this.content.sentiment = sentiment;
  this.content.sentimentScore = sentimentScore;
  this.content.isSpam = isSpam;
  this.content.spamScore = spamScore;
  
  this.aiAnalysis.isAnalyzed = true;
  this.aiAnalysis.analyzedAt = new Date();
  this.aiAnalysis.analysisModel = model;
  this.aiAnalysis.topics = topics;
  this.aiAnalysis.entities = entities;
  this.aiAnalysis.intent = intent;
  this.aiAnalysis.urgency = urgency;
  
  return this.save();
};

/**
 * Update quality scores
 */
CommentSchema.methods.updateQualityScores = function(scores) {
  const {
    readabilityScore = 0,
    grammarScore = 0,
    relevanceScore = 0,
    engagementScore = 0
  } = scores;
  
  this.quality.readabilityScore = readabilityScore;
  this.quality.grammarScore = grammarScore;
  this.quality.relevanceScore = relevanceScore;
  this.quality.engagementScore = engagementScore;
  
  // Calculate overall score
  this.quality.overallScore = Math.round(
    (readabilityScore + grammarScore + relevanceScore + engagementScore) / 4
  );
  
  return this.save();
};

// ==================== STATICS ====================

/**
 * Find comments by post
 */
CommentSchema.statics.findByPost = function(postId, options = {}) {
  const {
    status = 'visible',
    includeReplies = true,
    limit = 50,
    offset = 0,
    sortBy = 'createdAt',
    sortOrder = -1
  } = options;
  
  const query = { 
    postId, 
    isDeleted: false,
    'moderation.status': status
  };
  
  if (!includeReplies) {
    query.parentCommentId = { $exists: false };
  }
  
  return this.find(query)
    .sort({ [sortBy]: sortOrder })
    .limit(limit)
    .skip(offset)
    .populate('postId', 'content.text platform');
};

/**
 * Find comments needing response
 */
CommentSchema.statics.findNeedingResponse = function(userId, options = {}) {
  const {
    limit = 20,
    offset = 0,
    urgency = null
  } = options;
  
  const query = {
    userId,
    isDeleted: false,
    'moderation.status': 'visible',
    'response.hasResponse': false,
    'content.isSpam': false,
    'content.sentiment': { $ne: 'spam' }
  };
  
  if (urgency) {
    query['aiAnalysis.urgency'] = urgency;
  }
  
  return this.find(query)
    .sort({ 'aiAnalysis.urgency': -1, createdAt: -1 })
    .limit(limit)
    .skip(offset)
    .populate('postId', 'content.text platform');
};

/**
 * Find flagged comments
 */
CommentSchema.statics.findFlaggedComments = function(options = {}) {
  const {
    flagType = null,
    status = 'pending',
    limit = 20,
    offset = 0
  } = options;
  
  const query = {
    isDeleted: false,
    'flags.status': status
  };
  
  if (flagType) {
    query['flags.type'] = flagType;
  }
  
  return this.find(query)
    .sort({ 'flags.reportedAt': -1 })
    .limit(limit)
    .skip(offset)
    .populate('postId', 'content.text platform');
};

/**
 * Find spam comments
 */
CommentSchema.statics.findSpamComments = function(options = {}) {
  const {
    userId = null,
    limit = 20,
    offset = 0
  } = options;
  
  const query = {
    isDeleted: false,
    $or: [
      { 'content.isSpam': true },
      { 'content.spamScore': { $gte: 0.7 } }
    ]
  };
  
  if (userId) query.userId = userId;
  
  return this.find(query)
    .sort({ 'content.spamScore': -1, createdAt: -1 })
    .limit(limit)
    .skip(offset)
    .populate('postId', 'content.text platform');
};

/**
 * Search comments
 */
CommentSchema.statics.searchComments = function(searchQuery, options = {}) {
  const {
    userId = null,
    postId = null,
    platform = null,
    limit = 20,
    offset = 0
  } = options;
  
  const query = {
    $text: { $search: searchQuery },
    isDeleted: false,
    'moderation.status': 'visible'
  };
  
  if (userId) query.userId = userId;
  if (postId) query.postId = postId;
  if (platform) query.platform = platform;
  
  return this.find(query, { score: { $meta: 'textScore' } })
    .sort({ score: { $meta: 'textScore' } })
    .limit(limit)
    .skip(offset)
    .populate('postId', 'content.text platform');
};

/**
 * Get comment statistics
 */
CommentSchema.statics.getCommentStats = function(userId = null) {
  const matchStage = { isDeleted: false };
  if (userId) matchStage.userId = userId;
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalComments: { $sum: 1 },
        visibleComments: {
          $sum: { $cond: [{ $eq: ['$moderation.status', 'visible'] }, 1, 0] }
        },
        hiddenComments: {
          $sum: { $cond: [{ $eq: ['$moderation.status', 'hidden'] }, 1, 0] }
        },
        deletedComments: {
          $sum: { $cond: [{ $eq: ['$moderation.status', 'deleted'] }, 1, 0] }
        },
        spamComments: {
          $sum: { $cond: ['$content.isSpam', 1, 0] }
        },
        respondedComments: {
          $sum: { $cond: ['$response.hasResponse', 1, 0] }
        },
        totalEngagement: {
          $sum: {
            $add: [
              '$engagement.likes',
              '$engagement.replies',
              '$engagement.shares'
            ]
          }
        },
        averageResponseTime: { $avg: '$response.responseTime' }
      }
    }
  ]);
};

// ==================== MIDDLEWARE ====================

/**
 * Pre-save middleware
 */
CommentSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  // Auto-moderate spam comments
  if (this.content.spamScore >= 0.8 && this.moderation.status === 'visible') {
    this.moderation.status = 'hidden';
    this.moderation.reason = 'spam';
    this.moderation.moderatedBy = 'ai';
    this.moderation.moderatedAt = new Date();
  }
  
  // Auto-moderate negative sentiment comments
  if (this.content.sentiment === 'negative' && 
      this.content.sentimentScore <= -0.7 && 
      this.moderation.status === 'visible') {
    this.moderation.status = 'pending_review';
    this.moderation.reason = 'inappropriate';
    this.moderation.moderatedBy = 'ai';
    this.moderation.moderatedAt = new Date();
  }
  
  next();
});

/**
 * Pre-remove middleware (prevent accidental deletion)
 */
CommentSchema.pre('remove', function(next) {
  next(new Error('Use softDelete() method instead of remove()'));
});

// ==================== VALIDATION ====================

/**
 * Custom validation for comment content
 */
CommentSchema.path('content.text').validate(function(value) {
  if (!value || value.trim().length === 0) {
    return false;
  }
  
  // Check for excessive repetition
  const words = value.toLowerCase().split(/\s+/);
  const uniqueWords = new Set(words);
  if (words.length > 10 && uniqueWords.size / words.length < 0.3) {
    return false;
  }
  
  return true;
}, 'Comment text cannot be empty or contain excessive repetition');

// ==================== EXPORT ====================

export const Comment = mongoose.models.Comment || mongoose.model('Comment', CommentSchema);
export default Comment;
