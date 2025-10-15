import { AuditLog } from '../models/AuditLog.js';

/**
 * Production-Grade Audit Service
 * Centralized audit logging for compliance and security monitoring
 */
class AuditService {
  constructor() {
    this.isEnabled = process.env.NODE_ENV !== 'test';
  }

  /**
   * Log user authentication event
   */
  async logAuthEvent(eventType, userData, requestData = {}) {
    if (!this.isEnabled) return;

    try {
      await AuditLog.createLog({
        eventType,
        severity: this.getAuthEventSeverity(eventType),
        userId: userData.userId,
        email: userData.email,
        ipAddress: requestData.ipAddress,
        userAgent: requestData.userAgent,
        sessionId: requestData.sessionId,
        resourceType: 'user',
        resourceId: userData.userId,
        operation: 'login',
        description: `User ${eventType} event`,
        details: {
          authMethod: userData.authMethod,
          success: userData.success,
          failureReason: userData.failureReason
        },
        country: requestData.country,
        region: requestData.region,
        city: requestData.city,
        timezone: requestData.timezone,
        source: requestData.source || 'web',
        environment: process.env.NODE_ENV || 'production'
      });
    } catch (error) {
      console.error('Failed to log auth event:', error);
    }
  }

  /**
   * Log social media account connection
   */
  async logAccountConnection(eventType, userData, accountData, requestData = {}) {
    if (!this.isEnabled) return;

    try {
      await AuditLog.createLog({
        eventType,
        severity: 'medium',
        userId: userData.userId,
        email: userData.email,
        ipAddress: requestData.ipAddress,
        userAgent: requestData.userAgent,
        resourceType: accountData.platform === 'facebook' ? 'facebook_account' : 'instagram_account',
        resourceId: accountData.accountId,
        resourceName: accountData.name,
        platform: accountData.platform,
        operation: 'connect',
        description: `${accountData.platform} account ${eventType}`,
        details: {
          accountId: accountData.accountId,
          authType: accountData.authType,
          permissions: accountData.permissions
        },
        country: requestData.country,
        source: requestData.source || 'web',
        environment: process.env.NODE_ENV || 'production'
      });
    } catch (error) {
      console.error('Failed to log account connection:', error);
    }
  }

  /**
   * Log content publishing event
   */
  async logContentEvent(eventType, userData, contentData, requestData = {}) {
    if (!this.isEnabled) return;

    try {
      await AuditLog.createLog({
        eventType,
        severity: this.getContentEventSeverity(eventType),
        userId: userData.userId,
        email: userData.email,
        ipAddress: requestData.ipAddress,
        userAgent: requestData.userAgent,
        resourceType: 'post',
        resourceId: contentData.postId,
        resourceName: contentData.title || contentData.text?.substring(0, 50),
        platform: contentData.platform,
        operation: this.getContentOperation(eventType),
        description: `Content ${eventType} on ${contentData.platform}`,
        details: {
          postId: contentData.postId,
          platformPostId: contentData.platformPostId,
          contentType: contentData.type,
          isScheduled: contentData.isScheduled,
          scheduledAt: contentData.scheduledAt,
          aiGenerated: contentData.aiGenerated
        },
        country: requestData.country,
        source: requestData.source || 'web',
        environment: process.env.NODE_ENV || 'production'
      });
    } catch (error) {
      console.error('Failed to log content event:', error);
    }
  }

  /**
   * Log moderation event
   */
  async logModerationEvent(eventType, userData, moderationData, requestData = {}) {
    if (!this.isEnabled) return;

    try {
      await AuditLog.createLog({
        eventType,
        severity: 'high',
        userId: userData.userId,
        email: userData.email,
        ipAddress: requestData.ipAddress,
        userAgent: requestData.userAgent,
        resourceType: moderationData.resourceType,
        resourceId: moderationData.resourceId,
        operation: 'moderate',
        description: `Content moderation: ${eventType}`,
        details: {
          resourceId: moderationData.resourceId,
          resourceType: moderationData.resourceType,
          action: moderationData.action,
          reason: moderationData.reason,
          automated: moderationData.automated,
          confidence: moderationData.confidence
        },
        country: requestData.country,
        source: requestData.source || 'web',
        environment: process.env.NODE_ENV || 'production'
      });
    } catch (error) {
      console.error('Failed to log moderation event:', error);
    }
  }

  /**
   * Log API request
   */
  async logApiRequest(userData, requestData, responseData) {
    if (!this.isEnabled) return;

    try {
      const severity = this.getApiRequestSeverity(responseData.statusCode);
      
      await AuditLog.createLog({
        eventType: 'api_request',
        severity,
        userId: userData?.userId,
        email: userData?.email,
        ipAddress: requestData.ipAddress,
        userAgent: requestData.userAgent,
        sessionId: requestData.sessionId,
        resourceType: 'api',
        resourceId: requestData.endpoint,
        operation: 'read',
        description: `API request to ${requestData.endpoint}`,
        details: {
          endpoint: requestData.endpoint,
          method: requestData.method,
          parameters: requestData.parameters,
          responseSize: responseData.size
        },
        request: {
          method: requestData.method,
          endpoint: requestData.endpoint,
          statusCode: responseData.statusCode,
          responseTime: responseData.responseTime,
          requestSize: requestData.size,
          responseSize: responseData.size
        },
        error: responseData.statusCode >= 400 ? {
          hasError: true,
          errorCode: responseData.statusCode.toString(),
          errorMessage: responseData.errorMessage
        } : undefined,
        country: requestData.country,
        source: 'api',
        environment: process.env.NODE_ENV || 'production'
      });
    } catch (error) {
      console.error('Failed to log API request:', error);
    }
  }

  /**
   * Log security event
   */
  async logSecurityEvent(eventType, userData, securityData, requestData = {}) {
    if (!this.isEnabled) return;

    try {
      await AuditLog.createLog({
        eventType,
        severity: 'critical',
        userId: userData?.userId,
        email: userData?.email,
        ipAddress: requestData.ipAddress,
        userAgent: requestData.userAgent,
        operation: 'security',
        description: `Security event: ${eventType}`,
        details: {
          threatType: securityData.threatType,
          riskScore: securityData.riskScore,
          indicators: securityData.indicators,
          blocked: securityData.blocked
        },
        security: {
          isSuspicious: true,
          riskScore: securityData.riskScore,
          threatLevel: securityData.threatLevel,
          securityFlags: securityData.flags || []
        },
        country: requestData.country,
        source: requestData.source || 'system',
        environment: process.env.NODE_ENV || 'production'
      });
    } catch (error) {
      console.error('Failed to log security event:', error);
    }
  }

  /**
   * Log system event
   */
  async logSystemEvent(eventType, systemData, requestData = {}) {
    if (!this.isEnabled) return;

    try {
      await AuditLog.createLog({
        eventType,
        severity: this.getSystemEventSeverity(eventType),
        operation: 'system',
        description: `System event: ${eventType}`,
        details: {
          component: systemData.component,
          action: systemData.action,
          result: systemData.result,
          duration: systemData.duration,
          affectedRecords: systemData.affectedRecords
        },
        error: systemData.error ? {
          hasError: true,
          errorCode: systemData.error.code,
          errorMessage: systemData.error.message,
          stackTrace: systemData.error.stack
        } : undefined,
        source: 'system',
        environment: process.env.NODE_ENV || 'production'
      });
    } catch (error) {
      console.error('Failed to log system event:', error);
    }
  }

  /**
   * Log GDPR compliance event
   */
  async logGDPREvent(eventType, userData, gdprData, requestData = {}) {
    if (!this.isEnabled) return;

    try {
      await AuditLog.createLog({
        eventType,
        severity: 'high',
        userId: userData.userId,
        email: userData.email,
        ipAddress: requestData.ipAddress,
        userAgent: requestData.userAgent,
        operation: 'privacy',
        description: `GDPR compliance event: ${eventType}`,
        details: {
          requestType: gdprData.requestType,
          dataSubject: gdprData.dataSubject,
          dataTypes: gdprData.dataTypes,
          processingPurpose: gdprData.processingPurpose
        },
        compliance: {
          gdprRelevant: true,
          dataSubject: gdprData.dataSubject,
          legalBasis: gdprData.legalBasis,
          retentionPeriod: gdprData.retentionPeriod
        },
        country: requestData.country,
        source: requestData.source || 'web',
        environment: process.env.NODE_ENV || 'production'
      });
    } catch (error) {
      console.error('Failed to log GDPR event:', error);
    }
  }

  // Helper methods for determining severity levels
  getAuthEventSeverity(eventType) {
    const severityMap = {
      'user_login': 'low',
      'user_logout': 'low',
      'user_registration': 'medium',
      'password_change': 'medium',
      'password_reset': 'high',
      'two_factor_enabled': 'medium',
      'two_factor_disabled': 'high',
      'api_key_generated': 'medium',
      'api_key_revoked': 'medium'
    };
    return severityMap[eventType] || 'medium';
  }

  getContentEventSeverity(eventType) {
    const severityMap = {
      'post_created': 'low',
      'post_updated': 'low',
      'post_deleted': 'medium',
      'post_published': 'low',
      'post_scheduled': 'low',
      'post_failed': 'medium',
      'post_retried': 'low'
    };
    return severityMap[eventType] || 'low';
  }

  getContentOperation(eventType) {
    const operationMap = {
      'post_created': 'create',
      'post_updated': 'update',
      'post_deleted': 'delete',
      'post_published': 'publish',
      'post_scheduled': 'schedule',
      'post_failed': 'publish',
      'post_retried': 'publish'
    };
    return operationMap[eventType] || 'create';
  }

  getApiRequestSeverity(statusCode) {
    if (statusCode >= 500) return 'high';
    if (statusCode >= 400) return 'medium';
    return 'low';
  }

  getSystemEventSeverity(eventType) {
    const severityMap = {
      'system_startup': 'low',
      'system_shutdown': 'low',
      'database_backup': 'medium',
      'database_restore': 'high',
      'configuration_changed': 'high',
      'error_occurred': 'high',
      'security_alert': 'critical',
      'rate_limit_exceeded': 'medium'
    };
    return severityMap[eventType] || 'medium';
  }

  /**
   * Get audit logs for a user
   */
  async getUserAuditLogs(userId, options = {}) {
    return await AuditLog.findByUser(userId, options);
  }

  /**
   * Get security events
   */
  async getSecurityEvents(options = {}) {
    return await AuditLog.findSecurityEvents(options);
  }

  /**
   * Get error events
   */
  async getErrorEvents(options = {}) {
    return await AuditLog.findErrorEvents(options);
  }

  /**
   * Get audit statistics
   */
  async getAuditStatistics(options = {}) {
    return await AuditLog.getAuditStats(options);
  }
}

// Export singleton instance
export const auditService = new AuditService();
export default auditService;
