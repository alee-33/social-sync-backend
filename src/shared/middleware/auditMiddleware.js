import { auditService } from '../services/auditService.js';

/**
 * Production-Grade Audit Middleware
 * Automatically logs API requests and responses for compliance
 */
export const auditMiddleware = (options = {}) => {
  const {
    logRequests = true,
    logResponses = true,
    logErrors = true,
    excludePaths = ['/health', '/metrics', '/favicon.ico'],
    excludeMethods = ['OPTIONS'],
    sensitiveFields = ['password', 'token', 'secret', 'key']
  } = options;

  return async (req, res, next) => {
    const startTime = Date.now();
    const originalSend = res.send;
    const originalJson = res.json;

    // Skip logging for excluded paths and methods
    if (excludePaths.some(path => req.path.includes(path)) || 
        excludeMethods.includes(req.method)) {
      return next();
    }

    // Extract request data
    const requestData = {
      method: req.method,
      endpoint: req.path,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent'),
      sessionId: req.sessionID,
      parameters: sanitizeObject(req.query, sensitiveFields),
      body: sanitizeObject(req.body, sensitiveFields),
      size: JSON.stringify(req.body).length,
      country: req.headers['cf-ipcountry'] || req.headers['x-country'],
      region: req.headers['cf-region'] || req.headers['x-region'],
      city: req.headers['cf-city'] || req.headers['x-city'],
      timezone: req.headers['x-timezone']
    };

    // Extract user data
    const userData = {
      userId: req.user?.userId,
      email: req.user?.email,
      authMethod: req.user?.authMethod
    };

    // Override response methods to capture response data
    let responseData = {
      statusCode: 200,
      size: 0,
      responseTime: 0,
      errorMessage: null
    };

    res.send = function(data) {
      responseData.size = Buffer.byteLength(data, 'utf8');
      responseData.statusCode = res.statusCode;
      responseData.responseTime = Date.now() - startTime;
      
      if (res.statusCode >= 400) {
        responseData.errorMessage = typeof data === 'string' ? data : JSON.stringify(data);
      }

      // Log the request/response
      if (logRequests || logResponses || (logErrors && res.statusCode >= 400)) {
        auditService.logApiRequest(userData, requestData, responseData);
      }

      return originalSend.call(this, data);
    };

    res.json = function(data) {
      responseData.size = Buffer.byteLength(JSON.stringify(data), 'utf8');
      responseData.statusCode = res.statusCode;
      responseData.responseTime = Date.now() - startTime;
      
      if (res.statusCode >= 400) {
        responseData.errorMessage = data.message || JSON.stringify(data);
      }

      // Log the request/response
      if (logRequests || logResponses || (logErrors && res.statusCode >= 400)) {
        auditService.logApiRequest(userData, requestData, responseData);
      }

      return originalJson.call(this, data);
    };

    // Handle errors
    res.on('error', (error) => {
      responseData.statusCode = 500;
      responseData.responseTime = Date.now() - startTime;
      responseData.errorMessage = error.message;

      if (logErrors) {
        auditService.logApiRequest(userData, requestData, responseData);
      }
    });

    next();
  };
};

/**
 * Sanitize object to remove sensitive fields
 */
function sanitizeObject(obj, sensitiveFields) {
  if (!obj || typeof obj !== 'object') {
    return obj;
  }

  const sanitized = { ...obj };
  
  for (const field of sensitiveFields) {
    if (sanitized[field]) {
      sanitized[field] = '[REDACTED]';
    }
  }

  // Recursively sanitize nested objects
  for (const key in sanitized) {
    if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
      sanitized[key] = sanitizeObject(sanitized[key], sensitiveFields);
    }
  }

  return sanitized;
}

/**
 * Security audit middleware for suspicious activity detection
 */
export const securityAuditMiddleware = (options = {}) => {
  const {
    maxRequestsPerMinute = 60,
    suspiciousUserAgents = ['bot', 'crawler', 'spider', 'scraper'],
    blockedIPs = [],
    allowedIPs = []
  } = options;

  // Store request counts per IP
  const requestCounts = new Map();

  return async (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('User-Agent') || '';
    const now = Date.now();
    const minute = Math.floor(now / 60000);

    // Check blocked IPs
    if (blockedIPs.includes(ip)) {
      await auditService.logSecurityEvent('blocked_ip_access', null, {
        threatType: 'blocked_ip',
        riskScore: 100,
        threatLevel: 'critical',
        indicators: ['blocked_ip'],
        blocked: true
      }, { ipAddress: ip });
      
      return res.status(403).json({ error: 'Access denied' });
    }

    // Check allowed IPs (if whitelist is configured)
    if (allowedIPs.length > 0 && !allowedIPs.includes(ip)) {
      await auditService.logSecurityEvent('unauthorized_ip_access', null, {
        threatType: 'unauthorized_ip',
        riskScore: 80,
        threatLevel: 'high',
        indicators: ['unauthorized_ip'],
        blocked: true
      }, { ipAddress: ip });
      
      return res.status(403).json({ error: 'Access denied' });
    }

    // Check request rate
    const key = `${ip}_${minute}`;
    const count = requestCounts.get(key) || 0;
    requestCounts.set(key, count + 1);

    // Clean up old entries
    for (const [k, v] of requestCounts.entries()) {
      const [ipAddr, timeMinute] = k.split('_');
      if (parseInt(timeMinute) < minute - 5) {
        requestCounts.delete(k);
      }
    }

    // Check for rate limiting
    if (count > maxRequestsPerMinute) {
      await auditService.logSecurityEvent('rate_limit_exceeded', null, {
        threatType: 'rate_limit',
        riskScore: 70,
        threatLevel: 'high',
        indicators: ['high_request_rate'],
        blocked: true
      }, { ipAddress: ip, userAgent });
      
      return res.status(429).json({ error: 'Too many requests' });
    }

    // Check for suspicious user agents
    const isSuspiciousUA = suspiciousUserAgents.some(ua => 
      userAgent.toLowerCase().includes(ua.toLowerCase())
    );

    if (isSuspiciousUA) {
      await auditService.logSecurityEvent('suspicious_user_agent', null, {
        threatType: 'suspicious_ua',
        riskScore: 50,
        threatLevel: 'medium',
        indicators: ['suspicious_user_agent'],
        blocked: false
      }, { ipAddress: ip, userAgent });
    }

    // Check for missing or suspicious headers
    const suspiciousHeaders = [];
    if (!req.get('User-Agent')) suspiciousHeaders.push('missing_user_agent');
    if (!req.get('Accept')) suspiciousHeaders.push('missing_accept');
    if (req.get('X-Forwarded-For') && !req.get('X-Real-IP')) suspiciousHeaders.push('suspicious_proxy');

    if (suspiciousHeaders.length > 0) {
      await auditService.logSecurityEvent('suspicious_headers', null, {
        threatType: 'suspicious_headers',
        riskScore: 30,
        threatLevel: 'low',
        indicators: suspiciousHeaders,
        blocked: false
      }, { ipAddress: ip, userAgent });
    }

    next();
  };
};

/**
 * GDPR compliance middleware
 */
export const gdprAuditMiddleware = (options = {}) => {
  const {
    logDataAccess = true,
    logDataModification = true,
    logDataDeletion = true
  } = options;

  return async (req, res, next) => {
    const originalSend = res.send;
    const originalJson = res.json;

    // Check if this is a GDPR-relevant operation
    const isGDPRRelevant = 
      req.path.includes('/user') || 
      req.path.includes('/account') ||
      req.path.includes('/data') ||
      req.method === 'DELETE' ||
      req.method === 'PUT' ||
      req.method === 'PATCH';

    if (!isGDPRRelevant) {
      return next();
    }

    const userData = {
      userId: req.user?.userId,
      email: req.user?.email
    };

    const gdprData = {
      requestType: getGDPRRequestType(req),
      dataSubject: userData.userId,
      dataTypes: getDataTypes(req),
      processingPurpose: getProcessingPurpose(req),
      legalBasis: 'legitimate_interests',
      retentionPeriod: 2555 // 7 years
    };

    // Log GDPR event
    if (logDataAccess && req.method === 'GET') {
      await auditService.logGDPREvent('data_access', userData, gdprData, {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });
    }

    if (logDataModification && ['PUT', 'PATCH'].includes(req.method)) {
      await auditService.logGDPREvent('data_modification', userData, gdprData, {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });
    }

    if (logDataDeletion && req.method === 'DELETE') {
      await auditService.logGDPREvent('data_deletion', userData, gdprData, {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });
    }

    next();
  };
};

/**
 * Helper functions for GDPR middleware
 */
function getGDPRRequestType(req) {
  if (req.method === 'GET') return 'data_access';
  if (['PUT', 'PATCH'].includes(req.method)) return 'data_modification';
  if (req.method === 'DELETE') return 'data_deletion';
  return 'data_processing';
}

function getDataTypes(req) {
  const dataTypes = [];
  if (req.path.includes('/user')) dataTypes.push('personal_data');
  if (req.path.includes('/account')) dataTypes.push('account_data');
  if (req.path.includes('/post')) dataTypes.push('content_data');
  if (req.path.includes('/comment')) dataTypes.push('interaction_data');
  return dataTypes;
}

function getProcessingPurpose(req) {
  if (req.path.includes('/auth')) return 'authentication';
  if (req.path.includes('/post')) return 'content_management';
  if (req.path.includes('/comment')) return 'content_moderation';
  if (req.path.includes('/analytics')) return 'analytics';
  return 'service_provision';
}

export default {
  auditMiddleware,
  securityAuditMiddleware,
  gdprAuditMiddleware
};
