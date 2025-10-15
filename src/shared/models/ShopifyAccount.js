import mongoose from 'mongoose';
import { encryptionService } from '../services/encryptionService.js';

/**
 * Production-Grade Shopify Account Schema
 * Secure token storage with encryption for Shopify store integration
 */
const ShopifyAccountSchema = new mongoose.Schema({
  // Primary identifiers
  userId: {
    type: String,
    required: true,
    validate: {
      validator: (v) => /^[a-zA-Z0-9_-]{3,50}$/.test(v),
      message: 'User ID must be 3-50 characters, alphanumeric with _ or -'
    }
  },

  // Shopify store identifiers
  shopDomain: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: (v) => /^[a-zA-Z0-9-]+\.myshopify\.com$/.test(v),
      message: 'Shop domain must be a valid Shopify domain'
    }
  },

  shopId: {
    type: String,
    required: true,
    validate: {
      validator: (v) => /^\d+$/.test(v),
      message: 'Shop ID must be numeric'
    }
  },

  // Store information
  storeInfo: {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    email: {
      type: String,
      validate: {
        validator: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        message: 'Invalid email format'
      }
    },
    currency: {
      type: String,
      default: 'USD',
      maxlength: 3
    },
    timezone: {
      type: String,
      default: 'UTC'
    },
    domain: {
      type: String,
      validate: {
        validator: (v) => !v || /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v),
        message: 'Invalid domain format'
      }
    },
    planName: {
      type: String,
      default: 'basic'
    }
  },

  // ENCRYPTED TOKENS - Production Security
  encryptedAccessToken: {
    type: String,
    required: true
  },

  // Integration settings
  integrationSettings: {
    autoRespondToQueries: {
      type: Boolean,
      default: true
    },
    syncOrders: {
      type: Boolean,
      default: true
    },
    syncProducts: {
      type: Boolean,
      default: false
    },
    aiContentGeneration: {
      type: Boolean,
      default: true
    },
    webhookEnabled: {
      type: Boolean,
      default: true
    }
  },

  // Connection status
  connectionStatus: {
    type: String,
    enum: ['connected', 'disconnected', 'error', 'expired'],
    default: 'connected'
  },

  // Last sync information
  lastSync: {
    orders: {
      type: Date,
      default: Date.now
    },
    products: {
      type: Date,
      default: Date.now
    },
    customers: {
      type: Date,
      default: Date.now
    }
  },

  // Usage statistics
  usage: {
    ordersProcessed: {
      type: Number,
      default: 0
    },
    queriesResponded: {
      type: Number,
      default: 0
    },
    lastActivity: {
      type: Date,
      default: Date.now
    }
  },

  // Audit trail
  audit: {
    connectedAt: {
      type: Date,
      default: Date.now
    },
    lastTokenRefresh: {
      type: Date,
      default: Date.now
    },
    connectionAttempts: {
      type: Number,
      default: 1
    },
    lastError: {
      message: String,
      timestamp: Date,
      resolved: {
        type: Boolean,
        default: false
      }
    }
  }
}, {
  timestamps: true,
  collection: 'shopify_accounts'
});

// Indexes for performance
ShopifyAccountSchema.index({ userId: 1 });
ShopifyAccountSchema.index({ shopDomain: 1 });
ShopifyAccountSchema.index({ connectionStatus: 1 });
ShopifyAccountSchema.index({ 'audit.connectedAt': -1 });

// Pre-save middleware to encrypt access token
ShopifyAccountSchema.pre('save', async function(next) {
  if (this.isModified('encryptedAccessToken') && !this.encryptedAccessToken.startsWith('encrypted:')) {
    try {
      this.encryptedAccessToken = await encryptionService.encrypt(this.encryptedAccessToken);
    } catch (error) {
      return next(new Error('Failed to encrypt access token'));
    }
  }
  next();
});

// Instance method to get decrypted access token
ShopifyAccountSchema.methods.getAccessToken = async function() {
  try {
    return await encryptionService.decrypt(this.encryptedAccessToken);
  } catch (error) {
    throw new Error('Failed to decrypt access token');
  }
};

// Instance method to update connection status
ShopifyAccountSchema.methods.updateConnectionStatus = function(status, errorMessage = null) {
  this.connectionStatus = status;
  if (errorMessage) {
    this.audit.lastError = {
      message: errorMessage,
      timestamp: new Date(),
      resolved: false
    };
  }
  return this.save();
};

// Static method to find active connections
ShopifyAccountSchema.statics.findActiveConnections = function(userId = null) {
  const query = { connectionStatus: 'connected' };
  if (userId) {
    query.userId = userId;
  }
  return this.find(query);
};

// Static method to get store statistics
ShopifyAccountSchema.statics.getStoreStats = function(userId) {
  return this.aggregate([
    { $match: { userId } },
    {
      $group: {
        _id: null,
        totalStores: { $sum: 1 },
        activeStores: {
          $sum: { $cond: [{ $eq: ['$connectionStatus', 'connected'] }, 1, 0] }
        },
        totalOrdersProcessed: { $sum: '$usage.ordersProcessed' },
        totalQueriesResponded: { $sum: '$usage.queriesResponded' }
      }
    }
  ]);
};

export const ShopifyAccount = mongoose.model('ShopifyAccount', ShopifyAccountSchema);
