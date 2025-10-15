import mongoose from 'mongoose';
import { encryptionService } from '../services/encryptionService.js';

/**
 * Production-Grade User Schema
 * Central user management with proper validation and security
 */
const UserSchema = new mongoose.Schema({
  // Primary identifiers
  userId: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: (v) => /^[a-zA-Z0-9_-]{3,50}$/.test(v),
      message: 'User ID must be 3-50 characters, alphanumeric with _ or -'
    }
  },
  
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    validate: {
      validator: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      message: 'Invalid email format'
    }
  },

  // User profile
  profile: {
    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
      validate: {
        validator: (v) => /^[a-zA-Z\s'-]+$/.test(v),
        message: 'First name can only contain letters, spaces, hyphens, and apostrophes'
      }
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
      validate: {
        validator: (v) => /^[a-zA-Z\s'-]+$/.test(v),
        message: 'Last name can only contain letters, spaces, hyphens, and apostrophes'
      }
    },
    displayName: {
      type: String,
      trim: true,
      maxlength: 100
    },
    avatar: {
      type: String,
      validate: {
        validator: (v) => !v || /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v),
        message: 'Avatar must be a valid image URL'
      }
    },
    timezone: {
      type: String,
      default: 'UTC',
      validate: {
        validator: (v) => v === 'UTC' || /^[A-Za-z_]+\/[A-Za-z_]+$/.test(v),
        message: 'Invalid timezone format'
      }
    },
    language: {
      type: String,
      default: 'en',
      enum: ['en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'ko'],
      index: true
    }
  },

  // Security
  security: {
    passwordHash: {
      type: String,
      required: function() {
        return this.authMethod === 'email';
      }
    },
    passwordSalt: {
      type: String,
      required: function() {
        return this.authMethod === 'email';
      }
    },
    twoFactorEnabled: {
      type: Boolean,
      default: false
    },
    twoFactorSecret: {
      type: String,
      select: false
    },
    apiKey: {
      type: String,
      unique: true,
      sparse: true
    },
    lastPasswordChange: {
      type: Date,
      default: Date.now
    },
    failedLoginAttempts: {
      type: Number,
      default: 0
    },
    lockedUntil: {
      type: Date
    }
  },

  // Authentication method
  authMethod: {
    type: String,
    enum: ['email', 'oauth_google', 'oauth_facebook', 'oauth_github'],
    default: 'email'
  },

  // Account status
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'pending_verification'],
    default: 'pending_verification'
  },

  // Subscription and billing
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'basic', 'pro', 'enterprise'],
      default: 'free'
    },
    status: {
      type: String,
      enum: ['active', 'cancelled', 'expired', 'past_due'],
      default: 'active'
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: {
      type: Date
    },
    autoRenew: {
      type: Boolean,
      default: true
    }
  },

  // Usage tracking
  usage: {
    apiCallsToday: {
      type: Number,
      default: 0
    },
    apiCallsThisMonth: {
      type: Number,
      default: 0
    },
    lastApiCall: {
      type: Date
    },
    postsPublishedToday: {
      type: Number,
      default: 0
    },
    postsPublishedThisMonth: {
      type: Number,
      default: 0
    }
  },

  // Preferences
  preferences: {
    emailNotifications: {
      type: Boolean,
      default: true
    },
    pushNotifications: {
      type: Boolean,
      default: true
    },
    marketingEmails: {
      type: Boolean,
      default: false
    },
    dataRetention: {
      type: Number,
      default: 365, // days
      min: 30,
      max: 2555 // 7 years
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
  lastLoginAt: {
    type: Date,
    index: true
  },
  lastActivityAt: {
    type: Date,
    default: Date.now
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
  collection: 'users'
});

// ==================== INDEXES ====================

// Primary indexes (removed duplicates - already defined with unique: true in schema)
// UserSchema.index({ userId: 1 }, { unique: true }); // Already defined in schema
// UserSchema.index({ email: 1 }, { unique: true }); // Already defined in schema  
// UserSchema.index({ 'security.apiKey': 1 }, { unique: true, sparse: true }); // Already defined in schema

// Compound indexes for common queries
UserSchema.index({ status: 1, isDeleted: 1 });
UserSchema.index({ 'subscription.plan': 1, 'subscription.status': 1 });
UserSchema.index({ authMethod: 1, status: 1 });
UserSchema.index({ createdAt: -1, status: 1 });
UserSchema.index({ lastActivityAt: -1 });

// Partial indexes for performance (removed duplicates - userId and email already have unique indexes)
// UserSchema.index({ userId: 1 }, { partialFilterExpression: { isDeleted: false } }); // Duplicate of unique index
// UserSchema.index({ email: 1 }, { partialFilterExpression: { isDeleted: false } }); // Duplicate of unique index

// TTL index for inactive users (soft delete after 7 years)
UserSchema.index({ deletedAt: 1 }, { expireAfterSeconds: 0, partialFilterExpression: { isDeleted: true } });

// ==================== VIRTUALS ====================

UserSchema.virtual('fullName').get(function() {
  return `${this.profile.firstName} ${this.profile.lastName}`;
});

UserSchema.virtual('isLocked').get(function() {
  return !!(this.security.lockedUntil && this.security.lockedUntil > Date.now());
});

UserSchema.virtual('isActive').get(function() {
  return this.status === 'active' && !this.isDeleted;
});

UserSchema.virtual('hasValidSubscription').get(function() {
  return this.subscription.status === 'active' && 
         (!this.subscription.endDate || this.subscription.endDate > new Date());
});

// ==================== METHODS ====================

/**
 * Set password with secure hashing
 */
UserSchema.methods.setPassword = function(password) {
  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters long');
  }
  
  const hashed = encryptionService.hash(password);
  this.security.passwordHash = hashed.hash;
  this.security.passwordSalt = hashed.salt;
  this.security.lastPasswordChange = new Date();
  this.security.failedLoginAttempts = 0;
  this.security.lockedUntil = undefined;
  
  return this.save();
};

/**
 * Verify password
 */
UserSchema.methods.verifyPassword = function(password) {
  if (!this.security.passwordHash || !this.security.passwordSalt) {
    return false;
  }
  
  const hashedData = {
    hash: this.security.passwordHash,
    salt: this.security.passwordSalt,
    iterations: 100000,
    algorithm: 'pbkdf2-sha512'
  };
  
  return encryptionService.verifyHash(password, hashedData);
};

/**
 * Generate API key
 */
UserSchema.methods.generateApiKey = function() {
  const apiKey = encryptionService.generateApiKey();
  this.security.apiKey = apiKey;
  return this.save().then(() => apiKey);
};

/**
 * Increment failed login attempts
 */
UserSchema.methods.incLoginAttempts = function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.security.lockedUntil && this.security.lockedUntil < Date.now()) {
    return this.updateOne({
      $unset: { 'security.lockedUntil': 1 },
      $set: { 'security.failedLoginAttempts': 1 }
    });
  }
  
  const updates = { $inc: { 'security.failedLoginAttempts': 1 } };
  
  // Lock account after 5 failed attempts for 2 hours
  if (this.security.failedLoginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = { 'security.lockedUntil': Date.now() + 2 * 60 * 60 * 1000 };
  }
  
  return this.updateOne(updates);
};

/**
 * Reset failed login attempts
 */
UserSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $unset: { 'security.failedLoginAttempts': 1, 'security.lockedUntil': 1 }
  });
};

/**
 * Update last activity
 */
UserSchema.methods.updateActivity = function() {
  this.lastActivityAt = new Date();
  return this.save();
};

/**
 * Soft delete user
 */
UserSchema.methods.softDelete = function(deletedBy = 'system') {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.deletedBy = deletedBy;
  this.status = 'inactive';
  return this.save();
};

/**
 * Restore soft deleted user
 */
UserSchema.methods.restore = function() {
  this.isDeleted = false;
  this.deletedAt = undefined;
  this.deletedBy = undefined;
  this.status = 'active';
  return this.save();
};

// ==================== STATICS ====================

/**
 * Find active user by ID
 */
UserSchema.statics.findActiveUser = function(userId) {
  return this.findOne({ userId, isDeleted: false, status: 'active' });
};

/**
 * Find user by email
 */
UserSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase(), isDeleted: false });
};

/**
 * Find user by API key
 */
UserSchema.statics.findByApiKey = function(apiKey) {
  return this.findOne({ 'security.apiKey': apiKey, isDeleted: false, status: 'active' });
};

/**
 * Get user statistics
 */
UserSchema.statics.getUserStats = function() {
  return this.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        activeUsers: {
          $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
        },
        verifiedUsers: {
          $sum: { $cond: [{ $ne: ['$status', 'pending_verification'] }, 1, 0] }
        },
        premiumUsers: {
          $sum: { $cond: [{ $in: ['$subscription.plan', ['pro', 'enterprise']] }, 1, 0] }
        }
      }
    }
  ]);
};

// ==================== MIDDLEWARE ====================

/**
 * Pre-save middleware
 */
UserSchema.pre('save', function(next) {
  // Update timestamps
  this.updatedAt = new Date();
  
  // Set display name if not provided
  if (!this.profile.displayName) {
    this.profile.displayName = this.fullName;
  }
  
  // Validate subscription end date
  if (this.subscription.endDate && this.subscription.endDate <= this.subscription.startDate) {
    return next(new Error('Subscription end date must be after start date'));
  }
  
  next();
});

/**
 * Pre-remove middleware (prevent accidental deletion)
 */
UserSchema.pre('remove', function(next) {
  // Prevent hard deletion - use soft delete instead
  next(new Error('Use softDelete() method instead of remove()'));
});

// ==================== VALIDATION ====================

/**
 * Custom validation for subscription dates
 */
UserSchema.path('subscription.endDate').validate(function(value) {
  if (!value) return true;
  return value > this.subscription.startDate;
}, 'End date must be after start date');

/**
 * Custom validation for data retention
 */
UserSchema.path('preferences.dataRetention').validate(function(value) {
  return value >= 30 && value <= 2555;
}, 'Data retention must be between 30 and 2555 days');

// ==================== EXPORT ====================

export const User = mongoose.models.User || mongoose.model('User', UserSchema);
export default User;
