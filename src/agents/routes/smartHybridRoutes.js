// ====================== SMART HYBRID MULTI-AGENT SYSTEM ROUTES ===================

import express from 'express';
import SmartHybridAgentSystem from '../core/SmartHybridAgentSystem.js';
import { authenticateToken } from '../../shared/middleware/auth.js';
import { rateLimiter } from '../../shared/middleware/rateLimiter.js';
import { auditMiddleware } from '../../shared/middleware/auditMiddleware.js';

const router = express.Router();
const smartHybridAgentSystem = new SmartHybridAgentSystem();

// ====================== SMART HYBRID WORKFLOW ROUTES =====================

/**
 * @route   POST /api/v1/agents/smart-hybrid-workflow
 * @desc    Execute SMART hybrid multi-agent workflow (seconds response time)
 * @access  Private
 * @body    { topic: string, domain?: string, optimizationLevel?: string, options?: Object }
 */
router.post('/smart-hybrid-workflow',
  authenticateToken,
  rateLimiter('smart_hybrid', 10, 60), // 10 smart hybrid workflows per minute
  auditMiddleware(),
  async (req, res) => {
    try {
      const { topic, domain, optimizationLevel = 'balanced', options = {} } = req.body;
      const userId = req.user.id;

      if (!topic) {
        return res.status(400).json({
          success: false,
          error: 'Topic is required',
        });
      }

      // Set optimization level
      if (optimizationLevel) {
        smartHybridAgentSystem.setOptimizationLevel(optimizationLevel);
      }

      console.log(`🚀 Starting SMART Hybrid Workflow for user: ${userId}, topic: ${topic}, optimization: ${optimizationLevel}`);

      const result = await smartHybridAgentSystem.executeSmartHybridWorkflow(userId, topic, {
        domain,
        optimizationLevel,
        ...options,
      });

      if (result.success) {
        res.json({
          success: true,
          data: result.data,
          metadata: result.metadata,
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error,
          metadata: result.metadata,
        });
      }

    } catch (error) {
      console.error('Smart Hybrid Workflow execution error:', error);
      res.status(500).json({
        success: false,
        error: 'Smart Hybrid Workflow execution failed',
      });
    }
  }
);

/**
 * @route   POST /api/v1/agents/smart-hybrid-workflow-fast
 * @desc    Execute SMART hybrid workflow in FAST mode (3-5 seconds)
 * @access  Private
 * @body    { topic: string, domain?: string, options?: Object }
 */
router.post('/smart-hybrid-workflow-fast',
  authenticateToken,
  rateLimiter('smart_hybrid_fast', 20, 60), // 20 fast workflows per minute
  auditMiddleware(),
  async (req, res) => {
    try {
      const { topic, domain, options = {} } = req.body;
      const userId = req.user.id;

      if (!topic) {
        return res.status(400).json({
          success: false,
          error: 'Topic is required',
        });
      }

      // Set to fast optimization
      smartHybridAgentSystem.setOptimizationLevel('fast');

      console.log(`⚡ Starting FAST Smart Hybrid Workflow for user: ${userId}, topic: ${topic}`);

      const result = await smartHybridAgentSystem.executeSmartHybridWorkflow(userId, topic, {
        domain,
        optimizationLevel: 'fast',
        ...options,
      });

      if (result.success) {
        res.json({
          success: true,
          data: result.data,
          metadata: result.metadata,
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error,
          metadata: result.metadata,
        });
      }

    } catch (error) {
      console.error('Fast Smart Hybrid Workflow execution error:', error);
      res.status(500).json({
        success: false,
        error: 'Fast Smart Hybrid Workflow execution failed',
      });
    }
  }
);

/**
 * @route   POST /api/v1/agents/smart-hybrid-workflow-quality
 * @desc    Execute SMART hybrid workflow in QUALITY mode (10-15 seconds)
 * @access  Private
 * @body    { topic: string, domain?: string, options?: Object }
 */
router.post('/smart-hybrid-workflow-quality',
  authenticateToken,
  rateLimiter('smart_hybrid_quality', 5, 60), // 5 quality workflows per minute
  auditMiddleware(),
  async (req, res) => {
    try {
      const { topic, domain, options = {} } = req.body;
      const userId = req.user.id;

      if (!topic) {
        return res.status(400).json({
          success: false,
          error: 'Topic is required',
        });
      }

      // Set to quality optimization
      smartHybridAgentSystem.setOptimizationLevel('quality');

      console.log(`🎯 Starting QUALITY Smart Hybrid Workflow for user: ${userId}, topic: ${topic}`);

      const result = await smartHybridAgentSystem.executeSmartHybridWorkflow(userId, topic, {
        domain,
        optimizationLevel: 'quality',
        ...options,
      });

      if (result.success) {
        res.json({
          success: true,
          data: result.data,
          metadata: result.metadata,
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error,
          metadata: result.metadata,
        });
      }

    } catch (error) {
      console.error('Quality Smart Hybrid Workflow execution error:', error);
      res.status(500).json({
        success: false,
        error: 'Quality Smart Hybrid Workflow execution failed',
      });
    }
  }
);

// ====================== OPTIMIZATION CONTROL ROUTES =====================

/**
 * @route   POST /api/v1/agents/set-optimization-level
 * @desc    Set optimization level for smart hybrid system
 * @access  Private
 * @body    { level: string }
 */
router.post('/set-optimization-level',
  authenticateToken,
  async (req, res) => {
    try {
      const { level } = req.body;

      if (!level || !['fast', 'balanced', 'quality'].includes(level)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid optimization level. Use: fast, balanced, or quality',
        });
      }

      smartHybridAgentSystem.setOptimizationLevel(level);

      res.json({
        success: true,
        message: `Optimization level set to: ${level}`,
        data: {
          level,
          timeouts: {
            fast: '3 seconds',
            balanced: '8 seconds',
            quality: '15 seconds'
          }
        }
      });

    } catch (error) {
      console.error('Set optimization level error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to set optimization level',
      });
    }
  }
);

// ====================== SYSTEM INFO ROUTES ======================

/**
 * @route   GET /api/v1/agents/smart-hybrid-info
 * @desc    Get smart hybrid system information
 * @access  Private
 */
router.get('/smart-hybrid-info',
  authenticateToken,
  async (req, res) => {
    try {
      const systemInfo = smartHybridAgentSystem.getSystemInfo();
      
      res.json({
        success: true,
        data: systemInfo,
        metadata: {
          timestamp: new Date().toISOString(),
          system: 'SmartHybridAgentSystem'
        }
      });

    } catch (error) {
      console.error('System info error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get system information',
      });
    }
  }
);

/**
 * @route   GET /api/v1/agents/smart-hybrid-health
 * @desc    Smart hybrid system health check
 * @access  Private
 */
router.get('/smart-hybrid-health',
  authenticateToken,
  async (req, res) => {
    try {
      const startTime = Date.now();
      
      // Quick health check
      const systemInfo = smartHybridAgentSystem.getSystemInfo();
      const cacheStats = smartHybridAgentSystem.getCacheStats();
      
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      res.json({
        success: true,
        data: {
          status: 'healthy',
          system: 'SmartHybridAgentSystem',
          version: systemInfo.version,
          agents: systemInfo.agents,
          capabilities: systemInfo.capabilities,
          workflow: systemInfo.workflow,
          optimizationLevels: systemInfo.workflow.optimizationLevels,
          responseTime: systemInfo.workflow.responseTime,
          architecture: systemInfo.workflow.architecture,
          cache: {
            size: cacheStats.cacheSize,
            workflowStates: cacheStats.workflowStates,
            memoryUsage: `${(cacheStats.memoryUsage.heapUsed / 1024 / 1024).toFixed(2)}MB`
          },
          performance: {
            totalExecutions: cacheStats.performance.totalExecutions,
            averageExecutionTime: `${cacheStats.performance.averageExecutionTime.toFixed(0)}ms`,
            successRate: `${(cacheStats.performance.successRate * 100).toFixed(1)}%`,
            healthCheckResponseTime: `${responseTime}ms`
          }
        },
        metadata: {
          timestamp: new Date().toISOString(),
          responseTime: `${responseTime}ms`
        }
      });

    } catch (error) {
      console.error('Smart Hybrid health check error:', error);
      res.status(500).json({
        success: false,
        error: 'Smart Hybrid system health check failed',
      });
    }
  }
);

// ====================== CACHE MANAGEMENT ROUTES ======================

/**
 * @route   GET /api/v1/agents/smart-hybrid-cache-stats
 * @desc    Get smart hybrid cache statistics
 * @access  Private
 */
router.get('/smart-hybrid-cache-stats',
  authenticateToken,
  async (req, res) => {
    try {
      const cacheStats = smartHybridAgentSystem.getCacheStats();
      
      res.json({
        success: true,
        data: cacheStats,
        metadata: {
          timestamp: new Date().toISOString(),
          system: 'SmartHybridAgentSystem'
        }
      });

    } catch (error) {
      console.error('Cache stats error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get cache statistics',
      });
    }
  }
);

/**
 * @route   POST /api/v1/agents/clear-smart-hybrid-cache
 * @desc    Clear smart hybrid system cache
 * @access  Private
 */
router.post('/clear-smart-hybrid-cache',
  authenticateToken,
  async (req, res) => {
    try {
      smartHybridAgentSystem.clearCache();
      
      res.json({
        success: true,
        message: 'Smart Hybrid cache cleared successfully',
        metadata: {
          timestamp: new Date().toISOString(),
          system: 'SmartHybridAgentSystem'
        }
      });

    } catch (error) {
      console.error('Clear cache error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to clear cache',
      });
    }
  }
);

// ====================== PERFORMANCE COMPARISON ROUTES ======================

/**
 * @route   POST /api/v1/agents/compare-workflows
 * @desc    Compare different workflow types performance
 * @access  Private
 * @body    { topic: string, domain?: string, options?: Object }
 */
router.post('/compare-workflows',
  authenticateToken,
  rateLimiter('compare_workflows', 3, 60), // 3 comparisons per minute
  auditMiddleware(),
  async (req, res) => {
    try {
      const { topic, domain, options = {} } = req.body;
      const userId = req.user.id;

      if (!topic) {
        return res.status(400).json({
          success: false,
          error: 'Topic is required',
        });
      }

      console.log(`📊 Comparing workflows for topic: ${topic}`);

      const results = {};

      // Test Fast Mode
      const fastStart = Date.now();
      smartHybridAgentSystem.setOptimizationLevel('fast');
      const fastResult = await smartHybridAgentSystem.executeSmartHybridWorkflow(userId, topic, {
        domain,
        optimizationLevel: 'fast',
        ...options,
      });
      const fastDuration = Date.now() - fastStart;

      // Test Balanced Mode
      const balancedStart = Date.now();
      smartHybridAgentSystem.setOptimizationLevel('balanced');
      const balancedResult = await smartHybridAgentSystem.executeSmartHybridWorkflow(userId, topic, {
        domain,
        optimizationLevel: 'balanced',
        ...options,
      });
      const balancedDuration = Date.now() - balancedStart;

      // Test Quality Mode
      const qualityStart = Date.now();
      smartHybridAgentSystem.setOptimizationLevel('quality');
      const qualityResult = await smartHybridAgentSystem.executeSmartHybridWorkflow(userId, topic, {
        domain,
        optimizationLevel: 'quality',
        ...options,
      });
      const qualityDuration = Date.now() - qualityStart;

      results.fast = {
        duration: `${fastDuration}ms`,
        success: fastResult.success,
        trends: fastResult.data?.trends?.length || 0,
        strategies: fastResult.data?.strategy?.optimizedPrompts?.length || 0,
        content: fastResult.data?.content?.validatedContent?.length || 0,
        quality: fastResult.data?.review?.qualityScore || 0
      };

      results.balanced = {
        duration: `${balancedDuration}ms`,
        success: balancedResult.success,
        trends: balancedResult.data?.trends?.length || 0,
        strategies: balancedResult.data?.strategy?.optimizedPrompts?.length || 0,
        content: balancedResult.data?.content?.validatedContent?.length || 0,
        quality: balancedResult.data?.review?.qualityScore || 0
      };

      results.quality = {
        duration: `${qualityDuration}ms`,
        success: qualityResult.success,
        trends: qualityResult.data?.trends?.length || 0,
        strategies: qualityResult.data?.strategy?.optimizedPrompts?.length || 0,
        content: qualityResult.data?.content?.validatedContent?.length || 0,
        quality: qualityResult.data?.review?.qualityScore || 0
      };

      res.json({
        success: true,
        data: {
          topic,
          comparison: results,
          recommendation: {
            fast: 'Best for quick responses and demos',
            balanced: 'Best for production use with good quality',
            quality: 'Best for high-quality content when time allows'
          }
        },
        metadata: {
          timestamp: new Date().toISOString(),
          userId,
          totalDuration: `${fastDuration + balancedDuration + qualityDuration}ms`
        }
      });

    } catch (error) {
      console.error('Workflow comparison error:', error);
      res.status(500).json({
        success: false,
        error: 'Workflow comparison failed',
      });
    }
  }
);

export default router;
