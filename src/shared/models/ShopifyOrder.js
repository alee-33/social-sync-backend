import mongoose from 'mongoose';

/**
 * Shopify Order Schema
 * Tracks orders from Shopify stores for customer support and social media integration
 */
const ShopifyOrderSchema = new mongoose.Schema({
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

  // Shopify order identifiers
  shopifyOrderId: {
    type: String,
    required: true,
    validate: {
      validator: (v) => /^\d+$/.test(v),
      message: 'Shopify Order ID must be numeric'
    }
  },

  orderNumber: {
    type: String,
    required: true
  },

  // Order information
  orderInfo: {
    status: {
      type: String,
      enum: ['pending', 'paid', 'partially_paid', 'refunded', 'voided', 'partially_refunded', 'unfulfilled', 'fulfilled'],
      required: true
    },
    financialStatus: {
      type: String,
      enum: ['pending', 'authorized', 'partially_paid', 'paid', 'partially_refunded', 'refunded', 'voided'],
      required: true
    },
    fulfillmentStatus: {
      type: String,
      enum: ['fulfilled', 'null', 'partial', 'restocked'],
      default: 'null'
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      required: true,
      maxlength: 3
    },
    createdAt: {
      type: Date,
      required: true
    },
    updatedAt: {
      type: Date,
      required: true
    }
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
      validate: {
        validator: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        message: 'Invalid email format'
      }
    },
    firstName: String,
    lastName: String,
    phone: String
  },

  // Order items
  lineItems: [{
    id: {
      type: String,
      required: true
    },
    productId: {
      type: String,
      required: true
    },
    variantId: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    price: {
      type: Number,
      required: true,
      min: 0
    }
  }],

  // Shipping information
  shipping: {
    address: {
      firstName: String,
      lastName: String,
      company: String,
      address1: String,
      address2: String,
      city: String,
      province: String,
      country: String,
      zip: String,
      phone: String
    },
    method: String,
    trackingNumber: String,
    trackingCompany: String
  },

  // Social media integration flags
  socialMediaIntegration: {
    postedToSocial: {
      type: Boolean,
      default: false
    },
    socialMediaPostId: String,
    aiGeneratedContent: {
      type: Boolean,
      default: false
    },
    customerQueryResponded: {
      type: Boolean,
      default: false
    }
  },

  // Support and communication
  support: {
    hasCustomerQuery: {
      type: Boolean,
      default: false
    },
    lastCustomerMessage: Date,
    aiResponseGenerated: {
      type: Boolean,
      default: false
    },
    manualResponseRequired: {
      type: Boolean,
      default: false
    }
  },

  // Metadata for tracking
  metadata: {
    source: {
      type: String,
      default: 'shopify'
    },
    tags: [String],
    note: String
  }
}, {
  timestamps: true,
  collection: 'shopify_orders'
});

// Indexes for performance
ShopifyOrderSchema.index({ userId: 1 });
ShopifyOrderSchema.index({ shopifyAccountId: 1 });
ShopifyOrderSchema.index({ shopifyOrderId: 1 });
ShopifyOrderSchema.index({ 'orderInfo.status': 1 });
ShopifyOrderSchema.index({ 'customer.email': 1 });
ShopifyOrderSchema.index({ 'orderInfo.createdAt': -1 });
ShopifyOrderSchema.index({ 'support.hasCustomerQuery': 1 });

// Compound index for efficient queries
ShopifyOrderSchema.index({ 
  userId: 1, 
  'orderInfo.status': 1, 
  'orderInfo.createdAt': -1 
});

// Instance method to check if order needs attention
ShopifyOrderSchema.methods.needsAttention = function() {
  return (
    this.support.hasCustomerQuery ||
    this.support.manualResponseRequired ||
    this.orderInfo.status === 'pending' ||
    this.orderInfo.financialStatus === 'pending'
  );
};

// Instance method to mark as responded
ShopifyOrderSchema.methods.markAsResponded = function() {
  this.support.customerQueryResponded = true;
  this.support.manualResponseRequired = false;
  return this.save();
};

// Static method to find orders needing attention
ShopifyOrderSchema.statics.findOrdersNeedingAttention = function(userId) {
  return this.find({
    userId,
    $or: [
      { 'support.hasCustomerQuery': true },
      { 'support.manualResponseRequired': true },
      { 'orderInfo.status': 'pending' },
      { 'orderInfo.financialStatus': 'pending' }
    ]
  }).sort({ 'orderInfo.createdAt': -1 });
};

// Static method to get order statistics
ShopifyOrderSchema.statics.getOrderStats = function(userId, dateRange = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - dateRange);

  return this.aggregate([
    { $match: { userId, 'orderInfo.createdAt': { $gte: startDate } } },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$orderInfo.totalPrice' },
        pendingOrders: {
          $sum: { $cond: [{ $eq: ['$orderInfo.status', 'pending'] }, 1, 0] }
        },
        ordersWithQueries: {
          $sum: { $cond: ['$support.hasCustomerQuery', 1, 0] }
        },
        ordersResponded: {
          $sum: { $cond: ['$support.customerQueryResponded', 1, 0] }
        }
      }
    }
  ]);
};

export const ShopifyOrder = mongoose.model('ShopifyOrder', ShopifyOrderSchema);
