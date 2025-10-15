import mongoose from 'mongoose';

/**
 * Shopify Customer Query Schema
 * Tracks customer inquiries and support requests from Shopify stores
 */
const ShopifyCustomerQuerySchema = new mongoose.Schema({
  // Primary identifiers
  userId: {
    type: String,
    required: true,
    validate: {
      validator: (v) => /^[a-zA-Z0-9_-]{3,50}$/.test(v),
      message: 'User ID must be 3-50 characters, alphanumeric with _ or -'
    }
  },

  shopifyAccountId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ShopifyAccount',
    required: true
  },

  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ShopifyOrder',
    sparse: true // Not all queries are order-related
  },

  // Customer information
  customer: {
    id: {
      type: String,
      validate: {
        validator: (v) => !v || /^\d+$/.test(v),
        message: 'Customer ID must be numeric'
      }
    },
    email: {
      type: String,
      required: true,
      validate: {
        validator: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        message: 'Invalid email format'
      }
    },
    firstName: String,
    lastName: String,
    phone: String
  },

  // Query information
  queryInfo: {
    subject: {
      type: String,
      required: true,
      maxlength: 200
    },
    message: {
      type: String,
      required: true,
      maxlength: 2000
    },
    category: {
      type: String,
      enum: ['order_status', 'product_inquiry', 'shipping', 'return', 'refund', 'general', 'complaint', 'compliment'],
      default: 'general'
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    },
    status: {
      type: String,
      enum: ['new', 'in_progress', 'waiting_customer', 'resolved', 'closed'],
      default: 'new'
    },
    source: {
      type: String,
      enum: ['email', 'contact_form', 'social_media', 'phone', 'chat', 'other'],
      default: 'email'
    }
  },

  // AI Integration
  aiProcessing: {
    sentiment: {
      type: String,
      enum: ['positive', 'neutral', 'negative'],
      default: 'neutral'
    },
    intent: {
      type: String,
      enum: ['question', 'complaint', 'compliment', 'request', 'complaint'],
      default: 'question'
    },
    suggestedResponse: {
      type: String,
      maxlength: 1000
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0
    },
    autoResponseGenerated: {
      type: Boolean,
      default: false
    },
    autoResponseSent: {
      type: Boolean,
      default: false
    }
  },

  // Response tracking
  responses: [{
    type: {
      type: String,
      enum: ['auto', 'manual'],
      required: true
    },
    message: {
      type: String,
      required: true,
      maxlength: 1000
    },
    sentAt: {
      type: Date,
      default: Date.now
    },
    sentBy: {
      type: String,
      enum: ['ai', 'user', 'system'],
      required: true
    }
  }],

  // Resolution tracking
  resolution: {
    resolvedAt: Date,
    resolvedBy: {
      type: String,
      enum: ['ai', 'user', 'system']
    },
    resolutionNotes: String,
    customerSatisfaction: {
      type: String,
      enum: ['satisfied', 'neutral', 'dissatisfied'],
      sparse: true
    }
  },

  // Integration with social media
  socialMediaIntegration: {
    postedToSocial: {
      type: Boolean,
      default: false
    },
    socialMediaPostId: String,
    hashtags: [String],
    aiGeneratedContent: {
      type: Boolean,
      default: false
    }
  },

  // Metadata
  metadata: {
    tags: [String],
    assignedTo: String,
    estimatedResolutionTime: Date,
    actualResolutionTime: Number, // in minutes
    followUpRequired: {
      type: Boolean,
      default: false
    },
    followUpDate: Date
  }
}, {
  timestamps: true,
  collection: 'shopify_customer_queries'
});

// Indexes for performance
ShopifyCustomerQuerySchema.index({ userId: 1 });
ShopifyCustomerQuerySchema.index({ shopifyAccountId: 1 });
ShopifyCustomerQuerySchema.index({ 'customer.email': 1 });
ShopifyCustomerQuerySchema.index({ 'queryInfo.status': 1 });
ShopifyCustomerQuerySchema.index({ 'queryInfo.priority': 1 });
ShopifyCustomerQuerySchema.index({ 'queryInfo.category': 1 });
ShopifyCustomerQuerySchema.index({ createdAt: -1 });

// Compound indexes for efficient queries
ShopifyCustomerQuerySchema.index({ 
  userId: 1, 
  'queryInfo.status': 1, 
  createdAt: -1 
});

ShopifyCustomerQuerySchema.index({ 
  'queryInfo.priority': 1, 
  'queryInfo.status': 1, 
  createdAt: -1 
});

// Instance method to add response
ShopifyCustomerQuerySchema.methods.addResponse = function(type, message, sentBy) {
  this.responses.push({
    type,
    message,
    sentBy,
    sentAt: new Date()
  });
  
  // Update status based on response type
  if (type === 'manual') {
    this.queryInfo.status = 'in_progress';
  }
  
  return this.save();
};

// Instance method to mark as resolved
ShopifyCustomerQuerySchema.methods.markAsResolved = function(resolvedBy, notes = '') {
  this.queryInfo.status = 'resolved';
  this.resolution.resolvedAt = new Date();
  this.resolution.resolvedBy = resolvedBy;
  this.resolution.resolutionNotes = notes;
  
  // Calculate resolution time
  const resolutionTime = Math.round((new Date() - this.createdAt) / (1000 * 60));
  this.resolution.actualResolutionTime = resolutionTime;
  
  return this.save();
};

// Instance method to check if urgent
ShopifyCustomerQuerySchema.methods.isUrgent = function() {
  return this.queryInfo.priority === 'urgent' || 
         this.queryInfo.category === 'complaint' ||
         this.aiProcessing.sentiment === 'negative';
};

// Static method to find urgent queries
ShopifyCustomerQuerySchema.statics.findUrgentQueries = function(userId) {
  return this.find({
    userId,
    $or: [
      { 'queryInfo.priority': 'urgent' },
      { 'queryInfo.category': 'complaint' },
      { 'aiProcessing.sentiment': 'negative' }
    ],
    'queryInfo.status': { $nin: ['resolved', 'closed'] }
  }).sort({ createdAt: -1 });
};

// Static method to get query statistics
ShopifyCustomerQuerySchema.statics.getQueryStats = function(userId, dateRange = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - dateRange);

  return this.aggregate([
    { $match: { userId, createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: null,
        totalQueries: { $sum: 1 },
        resolvedQueries: {
          $sum: { $cond: [{ $eq: ['$queryInfo.status', 'resolved'] }, 1, 0] }
        },
        urgentQueries: {
          $sum: { $cond: [{ $eq: ['$queryInfo.priority', 'urgent'] }, 1, 0] }
        },
        autoResponses: {
          $sum: { $cond: ['$aiProcessing.autoResponseSent', 1, 0] }
        },
        averageResolutionTime: {
          $avg: '$resolution.actualResolutionTime'
        }
      }
    }
  ]);
};

export const ShopifyCustomerQuery = mongoose.model('ShopifyCustomerQuery', ShopifyCustomerQuerySchema);
