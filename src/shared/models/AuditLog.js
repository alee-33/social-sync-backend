import mongoose from 'mongoose';

/**
 * Production-Grade Audit Log Schema
 * Comprehensive audit trail for compliance and security monitoring
 * Tracks all user actions, system events, and data changes
 */
const AuditLogSchema = new mongoose.Schema({
  // Event identification
  eventId: {
    type: String,
    required: true,
    unique: true,
    
    default: function() {
      return `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
  },

  // Event classification
  eventType: {
    type: String,
    required: true,
    enum: [
      // Authentication events
      'user_login',
      'user_logout',
      'user_registration',
      'password_change',
      'password_reset',
      'two_factor_enabled',
      'two_factor_disabled',
      'api_key_generated',
      'api_key_revoked',
      
      // Account events
      'account_created',
      'account_updated',
      'account_deleted',
      'account_suspended',
      'account_restored',
      'subscription_changed',
      'permissions_granted',
      'permissions_revoked',
      
      // Social media events
      'facebook_connected',
      'facebook_disconnected',
      'instagram_connected',
      'instagram_disconnected',
      'token_refreshed',
      'token_expired',
      'permissions_updated',
      
      // Content events
      'post_created',
      'post_updated',
      'post_deleted',
      'post_published',
      'post_scheduled',
      'post_failed',
      'post_retried',
      'comment_created',
      'comment_updated',
      'comment_deleted',
      'comment_hidden',
      'comment_restored',
      'comment_responded',
      
      // Moderation events
      'content_flagged',
      'content_moderated',
      'spam_detected',
      'inappropriate_content',
      'automated_action',
      'manual_review',
      
      // System events
      'system_startup',
      'system_shutdown',
      'database_backup',
      'database_restore',
      'configuration_changed',
      'error_occurred',
      'security_alert',
      'rate_limit_exceeded',
      
      // Data events
      'data_exported',
      'data_imported',
      'data_deleted',
      'data_archived',
      'data_restored',
      'privacy_request',
      'gdpr_request'
    ],
  },

  // Event severity
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium',
  },

  // User information
  user: {
    userId: {
      type: String,
      validate: {
        validator: (v) => !v || /^[a-zA-Z0-9_-]{3,50}$/.test(v),
        message: 'User ID must be 3-50 characters, alphanumeric with _ or -'
      }
    },
    email: {
      type: String,
      validate: {
        validator: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        message: 'Invalid email format'
      }
    },
    ipAddress: {
      type: String,
      validate: {
        validator: (v) => !v || /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|^[0-9a-fA-F:]+$/.test(v),
        message: 'Invalid IP address format'
      }
    },
    userAgent: {
      type: String,
      maxlength: 500
    },
    sessionId: {
      type: String,
    }
  },

  // Resource information
  resource: {
    type: {
      type: String,
      enum: ['user', 'facebook_account', 'instagram_account', 'post', 'comment', 'system', 'api'],
    },
    id: {
      type: String,
    },
    name: {
      type: String,
      maxlength: 200
    },
    platform: {
      type: String,
      enum: ['facebook', 'instagram', 'system', 'api']
    }
  },

  // Action details
  action: {
    operation: {
      type: String,
      enum: ['create', 'read', 'update', 'delete', 'login', 'logout', 'connect', 'disconnect', 'publish', 'schedule', 'moderate', 'flag', 'export', 'import'],
      required: true,
    },
    description: {
      type: String,
      required: true,
      maxlength: 500
    },
    details: {
      type: mongoose.Schema.Types.Mixed
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed
    }
  },

  // Request information
  request: {
    method: {
      type: String,
      enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
    },
    endpoint: {
      type: String,
      maxlength: 200
    },
    statusCode: {
      type: Number,
      min: 100,
      max: 599,
    },
    responseTime: {
      type: Number, // in milliseconds
      min: 0
    },
    requestSize: {
      type: Number, // in bytes
      min: 0
    },
    responseSize: {
      type: Number, // in bytes
      min: 0
    }
  },

  // Security information
  security: {
    isSuspicious: {
      type: Boolean,
      default: false,
    },
    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    threatLevel: {
      type: String,
      enum: ['none', 'low', 'medium', 'high', 'critical'],
      default: 'none',
    },
    securityFlags: [{
      flag: {
        type: String,
        enum: [
          'multiple_failed_logins',
          'unusual_location',
          'suspicious_ip',
          'rate_limit_exceeded',
          'invalid_token',
          'permission_escalation',
          'data_exfiltration',
          'automated_behavior',
          'malicious_content',
          'spam_activity'
        ]
      },
      description: {
        type: String,
        maxlength: 200
      },
      confidence: {
        type: Number,
        min: 0,
        max: 1
      }
    }]
  },

  // Data changes (for update operations)
  changes: {
    before: {
      type: mongoose.Schema.Types.Mixed
    },
    after: {
      type: mongoose.Schema.Types.Mixed
    },
    fieldsChanged: [{
      field: {
        type: String,
        required: true
      },
      oldValue: mongoose.Schema.Types.Mixed,
      newValue: mongoose.Schema.Types.Mixed
    }]
  },

  // Error information
  error: {
    hasError: {
      type: Boolean,
      default: false,
    },
    errorCode: {
      type: String,
      maxlength: 50
    },
    errorMessage: {
      type: String,
      maxlength: 1000
    },
    stackTrace: {
      type: String
    }
  },

  // Compliance information
  compliance: {
    gdprRelevant: {
      type: Boolean,
      default: false,
    },
    dataSubject: {
      type: String,
      maxlength: 100
    },
    legalBasis: {
      type: String,
      enum: ['consent', 'contract', 'legal_obligation', 'vital_interests', 'public_task', 'legitimate_interests']
    },
    retentionPeriod: {
      type: Number, // in days
      default: 2555 // 7 years
    }
  },

  // Geographic information
  location: {
    country: {
      type: String,
      maxlength: 50,
    },
    region: {
      type: String,
      maxlength: 50
    },
    city: {
      type: String,
      maxlength: 50
    },
    timezone: {
      type: String,
      maxlength: 50
    }
  },

  // Timestamp information
  timestamp: {
    type: Date,
    default: Date.now,
    required: true,
    
  },

  // Additional metadata
  metadata: {
    source: {
      type: String,
      enum: ['web', 'api', 'mobile', 'system', 'cron', 'webhook'],
      default: 'web',
    },
    version: {
      type: String,
      maxlength: 20
    },
    environment: {
      type: String,
      enum: ['development', 'staging', 'production'],
      default: 'production',
    },
    tags: [{
      type: String,
      maxlength: 50
    }]
  }
}, {
  timestamps: false, // We use custom timestamp field
  collection: 'audit_logs'
});

// ==================== INDEXES ====================

// Primary indexes
// AuditLogSchema.index({ eventId: 1 }, { unique: true }); // Already defined in schema with unique: true
// AuditLogSchema.index({ timestamp: -1 }); // Removed - covered by partial indexes below
AuditLogSchema.index({ eventType: 1, timestamp: -1 });

// Compound indexes for common queries
AuditLogSchema.index({ 'user.userId': 1, timestamp: -1 });
AuditLogSchema.index({ 'user.email': 1, timestamp: -1 });
AuditLogSchema.index({ 'user.ipAddress': 1, timestamp: -1 });
AuditLogSchema.index({ 'resource.type': 1, 'resource.id': 1, timestamp: -1 });
AuditLogSchema.index({ 'action.operation': 1, timestamp: -1 });
AuditLogSchema.index({ severity: 1, timestamp: -1 });
AuditLogSchema.index({ 'security.isSuspicious': 1, timestamp: -1 });
AuditLogSchema.index({ 'security.threatLevel': 1, timestamp: -1 });
AuditLogSchema.index({ 'error.hasError': 1, timestamp: -1 });
AuditLogSchema.index({ 'compliance.gdprRelevant': 1, timestamp: -1 });

// Partial indexes for performance (removed duplicates)
// AuditLogSchema.index({ timestamp: -1 }, { partialFilterExpression: { 'security.isSuspicious': true } }); // Removed to fix duplicate
// AuditLogSchema.index({ timestamp: -1 }, { partialFilterExpression: { 'error.hasError': true } }); // Removed to fix duplicate
// AuditLogSchema.index({ timestamp: -1 }, { partialFilterExpression: { 'compliance.gdprRelevant': true } }); // Removed to fix duplicate

// TTL index for automatic cleanup (7 years retention)
AuditLogSchema.index(
  { timestamp: 1 }, 
  { 
    expireAfterSeconds: 7 * 365 * 24 * 60 * 60, // 7 years
    partialFilterExpression: { 'compliance.gdprRelevant': false }
  }
);

// TTL index for GDPR data (shorter retention) - removed to fix duplicate
// AuditLogSchema.index(
//   { timestamp: 1 }, 
//   { 
//     expireAfterSeconds: 365 * 24 * 60 * 60, // 1 year
//     partialFilterExpression: { 'compliance.gdprRelevant': true }
//   }
// );

// ==================== VIRTUALS ====================

AuditLogSchema.virtual('isHighRisk').get(function() {
  return this.security.riskScore >= 70 || this.security.threatLevel === 'high' || this.security.threatLevel === 'critical';
});

AuditLogSchema.virtual('isSecurityEvent').get(function() {
  return this.security.isSuspicious || this.security.threatLevel !== 'none' || this.security.securityFlags.length > 0;
});

AuditLogSchema.virtual('isErrorEvent').get(function() {
  return this.error.hasError || this.request.statusCode >= 400;
});

AuditLogSchema.virtual('isComplianceEvent').get(function() {
  return this.compliance.gdprRelevant || this.eventType.includes('privacy') || this.eventType.includes('gdpr');
});

// ==================== METHODS ====================

/**
 * Mark as suspicious
 */
AuditLogSchema.methods.markSuspicious = function(riskScore, threatLevel, flags = []) {
  this.security.isSuspicious = true;
  this.security.riskScore = riskScore;
  this.security.threatLevel = threatLevel;
  this.security.securityFlags = flags;
  this.severity = threatLevel === 'critical' ? 'critical' : 'high';
  return this.save();
};

/**
 * Add security flag
 */
AuditLogSchema.methods.addSecurityFlag = function(flag, description, confidence = 1.0) {
  this.security.securityFlags.push({
    flag,
    description,
    confidence
  });
  
  // Update risk score based on flags
  this.security.riskScore = Math.min(100, this.security.riskScore + (confidence * 20));
  
  return this.save();
};

/**
 * Set error information
 */
AuditLogSchema.methods.setError = function(errorCode, errorMessage, stackTrace = '') {
  this.error.hasError = true;
  this.error.errorCode = errorCode;
  this.error.errorMessage = errorMessage;
  this.error.stackTrace = stackTrace;
  this.severity = 'high';
  return this.save();
};

/**
 * Set GDPR compliance
 */
AuditLogSchema.methods.setGDPRCompliance = function(dataSubject, legalBasis, retentionPeriod = 365) {
  this.compliance.gdprRelevant = true;
  this.compliance.dataSubject = dataSubject;
  this.compliance.legalBasis = legalBasis;
  this.compliance.retentionPeriod = retentionPeriod;
  return this.save();
};

/**
 * Add change tracking
 */
AuditLogSchema.methods.addChanges = function(before, after, fieldsChanged = []) {
  this.changes.before = before;
  this.changes.after = after;
  this.changes.fieldsChanged = fieldsChanged;
  return this.save();
};

// ==================== STATICS ====================

/**
 * Create audit log entry
 */
AuditLogSchema.statics.createLog = function(logData) {
  const {
    eventType,
    severity = 'medium',
    userId = null,
    email = null,
    ipAddress = null,
    userAgent = null,
    sessionId = null,
    resourceType = null,
    resourceId = null,
    resourceName = null,
    platform = null,
    operation,
    description,
    details = {},
    metadata = {},
    method = null,
    endpoint = null,
    statusCode = null,
    responseTime = null,
    requestSize = null,
    responseSize = null,
    gdprRelevant = false,
    dataSubject = null,
    legalBasis = null,
    retentionPeriod = 2555,
    country = null,
    region = null,
    city = null,
    timezone = null,
    source = 'web',
    version = null,
    environment = 'production',
    tags = []
  } = logData;

  return this.create({
    eventType,
    severity,
    user: {
      userId,
      email,
      ipAddress,
      userAgent,
      sessionId
    },
    resource: {
      type: resourceType,
      id: resourceId,
      name: resourceName,
      platform
    },
    action: {
      operation,
      description,
      details,
      metadata
    },
    request: {
      method,
      endpoint,
      statusCode,
      responseTime,
      requestSize,
      responseSize
    },
    compliance: {
      gdprRelevant,
      dataSubject,
      legalBasis,
      retentionPeriod
    },
    location: {
      country,
      region,
      city,
      timezone
    },
    metadata: {
      source,
      version,
      environment,
      tags
    }
  });
};

/**
 * Find logs by user
 */
AuditLogSchema.statics.findByUser = function(userId, options = {}) {
  const {
    startDate = null,
    endDate = null,
    eventTypes = null,
    limit = 100,
    offset = 0
  } = options;

  const query = { 'user.userId': userId };

  if (startDate || endDate) {
    query.timestamp = {};
    if (startDate) query.timestamp.$gte = startDate;
    if (endDate) query.timestamp.$lte = endDate;
  }

  if (eventTypes && eventTypes.length > 0) {
    query.eventType = { $in: eventTypes };
  }

  return this.find(query)
    .sort({ timestamp: -1 })
    .limit(limit)
    .skip(offset);
};

/**
 * Find security events
 */
AuditLogSchema.statics.findSecurityEvents = function(options = {}) {
  const {
    startDate = null,
    endDate = null,
    threatLevel = null,
    limit = 100,
    offset = 0
  } = options;

  const query = {
    $or: [
      { 'security.isSuspicious': true },
      { 'security.threatLevel': { $ne: 'none' } },
      { 'security.securityFlags': { $exists: true, $ne: [] } }
    ]
  };

  if (startDate || endDate) {
    query.timestamp = {};
    if (startDate) query.timestamp.$gte = startDate;
    if (endDate) query.timestamp.$lte = endDate;
  }

  if (threatLevel) {
    query['security.threatLevel'] = threatLevel;
  }

  return this.find(query)
    .sort({ timestamp: -1 })
    .limit(limit)
    .skip(offset);
};

/**
 * Find error events
 */
AuditLogSchema.statics.findErrorEvents = function(options = {}) {
  const {
    startDate = null,
    endDate = null,
    severity = null,
    limit = 100,
    offset = 0
  } = options;

  const query = {
    $or: [
      { 'error.hasError': true },
      { 'request.statusCode': { $gte: 400 } }
    ]
  };

  if (startDate || endDate) {
    query.timestamp = {};
    if (startDate) query.timestamp.$gte = startDate;
    if (endDate) query.timestamp.$lte = endDate;
  }

  if (severity) {
    query.severity = severity;
  }

  return this.find(query)
    .sort({ timestamp: -1 })
    .limit(limit)
    .skip(offset);
};

/**
 * Get audit statistics
 */
AuditLogSchema.statics.getAuditStats = function(options = {}) {
  const {
    startDate = null,
    endDate = null,
    userId = null
  } = options;

  const matchStage = {};

  if (startDate || endDate) {
    matchStage.timestamp = {};
    if (startDate) matchStage.timestamp.$gte = startDate;
    if (endDate) matchStage.timestamp.$lte = endDate;
  }

  if (userId) {
    matchStage['user.userId'] = userId;
  }

  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalEvents: { $sum: 1 },
        securityEvents: {
          $sum: { $cond: [{ $eq: ['$security.isSuspicious', true] }, 1, 0] }
        },
        errorEvents: {
          $sum: { $cond: [{ $eq: ['$error.hasError', true] }, 1, 0] }
        },
        gdprEvents: {
          $sum: { $cond: [{ $eq: ['$compliance.gdprRelevant', true] }, 1, 0] }
        },
        criticalEvents: {
          $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] }
        },
        highEvents: {
          $sum: { $cond: [{ $eq: ['$severity', 'high'] }, 1, 0] }
        },
        averageRiskScore: { $avg: '$security.riskScore' }
      }
    }
  ]);
};

// ==================== MIDDLEWARE ====================

/**
 * Pre-save middleware
 */
AuditLogSchema.pre('save', function(next) {
  // Auto-calculate severity based on security flags
  if (this.security.securityFlags.length > 0) {
    const highRiskFlags = this.security.securityFlags.filter(flag => flag.confidence > 0.7);
    if (highRiskFlags.length > 0) {
      this.severity = 'high';
    }
  }

  // Auto-calculate threat level based on risk score
  if (this.security.riskScore >= 80) {
    this.security.threatLevel = 'critical';
  } else if (this.security.riskScore >= 60) {
    this.security.threatLevel = 'high';
  } else if (this.security.riskScore >= 40) {
    this.security.threatLevel = 'medium';
  } else if (this.security.riskScore >= 20) {
    this.security.threatLevel = 'low';
  }

  next();
});

// ==================== EXPORT ====================

export const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', AuditLogSchema);
export default AuditLog;
