// ====================== TRUE MULTI-AGENT SYSTEM ROUTES ===================

import express from 'express';
import TrueMultiAgentSystem from '../core/TrueMultiAgentSystem.js';
import { authenticateToken } from '../../shared/middleware/auth.js';
import { rateLimiter } from '../../shared/middleware/rateLimiter.js';
import { auditMiddleware } from '../../shared/middleware/auditMiddleware.js';

const router = express.Router();
const trueMultiAgentSystem = new TrueMultiAgentSystem();

// ====================== TRUE MULTI-AGENT WORKFLOW ROUTES =====================

/**
 * @route   POST /api/v1/agents/true-multi-agent-workflow
 * @desc    Execute TRUE multi-agent workflow (n8n-like sequential execution)
 * @access  Private
 * @body    { topic: string, domain?: string, options?: Object }
 */
router.post('/true-multi-agent-workflow',
  authenticateToken,
  rateLimiter('true_multi_agent', 3, 60), // 3 true multi-agent workflows per minute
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

      console.log(`🤖 Starting TRUE Multi-Agent Workflow for user: ${userId}, topic: ${topic}`);

      const result = await trueMultiAgentSystem.executeTrueMultiAgentWorkflow(userId, topic, {
        domain,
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
      console.error('True Multi-Agent Workflow execution error:', error);
      res.status(500).json({
        success: false,
        error: 'True Multi-Agent Workflow execution failed',
      });
    }
  }
);

/**
 * @route   POST /api/v1/agents/execute-individual-agent
 * @desc    Execute a specific agent with state management
 * @access  Private
 * @body    { agentName: string, state: Object }
 */
router.post('/execute-individual-agent',
  authenticateToken,
  rateLimiter('individual_agent', 10, 60), // 10 individual agent executions per minute
  auditMiddleware(),
  async (req, res) => {
    try {
      const { agentName, state } = req.body;
      const userId = req.user.id;

      if (!agentName) {
        return res.status(400).json({
          success: false,
          error: 'Agent name is required',
        });
      }

      if (!state) {
        return res.status(400).json({
          success: false,
          error: 'State is required',
        });
      }

      console.log(`🤖 Executing individual agent: ${agentName} for user: ${userId}`);

      const result = await trueMultiAgentSystem.executeIndividualAgent(agentName, {
        userId,
        ...state,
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
      console.error('Individual agent execution error:', error);
      res.status(500).json({
        success: false,
        error: 'Individual agent execution failed',
      });
    }
  }
);

// ====================== WORKFLOW STATE MANAGEMENT ROUTES ============

/**
 * @route   GET /api/v1/agents/workflow-state/:workflowId
 * @desc    Get workflow state by ID
 * @access  Private
 */
router.get('/workflow-state/:workflowId',
  authenticateToken,
  async (req, res) => {
    try {
      const { workflowId } = req.params;
      
      const state = trueMultiAgentSystem.getWorkflowState(workflowId);
      
      if (state) {
        res.json({
          success: true,
          data: state,
          metadata: {
            workflowId,
            timestamp: new Date().toISOString()
          }
        });
      } else {
        res.status(404).json({
          success: false,
          error: 'Workflow state not found',
          metadata: {
            workflowId,
            timestamp: new Date().toISOString()
          }
        });
      }

    } catch (error) {
      console.error('Get workflow state error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get workflow state',
      });
    }
  }
);

/**
 * @route   DELETE /api/v1/agents/workflow-state/:workflowId
 * @desc    Clear workflow state by ID
 * @access  Private
 */
router.delete('/workflow-state/:workflowId',
  authenticateToken,
  async (req, res) => {
    try {
      const { workflowId } = req.params;
      
      trueMultiAgentSystem.clearWorkflowState(workflowId);
      
      res.json({
        success: true,
        message: 'Workflow state cleared successfully',
        metadata: {
          workflowId,
          timestamp: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('Clear workflow state error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to clear workflow state',
      });
    }
  }
);

// ====================== SYSTEM INFO ROUTES ======================

/**
 * @route   GET /api/v1/agents/true-multi-agent-info
 * @desc    Get true multi-agent system information
 * @access  Private
 */
router.get('/true-multi-agent-info',
  authenticateToken,
  async (req, res) => {
    try {
      const systemInfo = trueMultiAgentSystem.getSystemInfo();
      
      res.json({
        success: true,
        data: systemInfo,
        metadata: {
          timestamp: new Date().toISOString(),
          system: 'TrueMultiAgentSystem'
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
 * @route   GET /api/v1/agents/true-multi-agent-health
 * @desc    True multi-agent system health check
 * @access  Private
 */
router.get('/true-multi-agent-health',
  authenticateToken,
  async (req, res) => {
    try {
      const startTime = Date.now();
      
      // Quick health check
      const systemInfo = trueMultiAgentSystem.getSystemInfo();
      const cacheStats = trueMultiAgentSystem.getCacheStats();
      
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      res.json({
        success: true,
        data: {
          status: 'healthy',
          system: 'TrueMultiAgentSystem',
          version: systemInfo.version,
          agents: systemInfo.agents,
          capabilities: systemInfo.capabilities,
          workflow: systemInfo.workflow,
          cache: {
            size: cacheStats.cacheSize,
            workflowStates: cacheStats.workflowStates,
            memoryUsage: `${(cacheStats.memoryUsage.heapUsed / 1024 / 1024).toFixed(2)}MB`
          },
          performance: {
            healthCheckResponseTime: `${responseTime}ms`
          }
        },
        metadata: {
          timestamp: new Date().toISOString(),
          responseTime: `${responseTime}ms`
        }
      });

    } catch (error) {
      console.error('True Multi-Agent health check error:', error);
      res.status(500).json({
        success: false,
        error: 'True Multi-Agent system health check failed',
      });
    }
  }
);

// ====================== CACHE MANAGEMENT ROUTES ======================

/**
 * @route   GET /api/v1/agents/true-multi-agent-cache-stats
 * @desc    Get true multi-agent cache statistics
 * @access  Private
 */
router.get('/true-multi-agent-cache-stats',
  authenticateToken,
  async (req, res) => {
    try {
      const cacheStats = trueMultiAgentSystem.getCacheStats();
      
      res.json({
        success: true,
        data: cacheStats,
        metadata: {
          timestamp: new Date().toISOString(),
          system: 'TrueMultiAgentSystem'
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
 * @route   POST /api/v1/agents/clear-true-multi-agent-cache
 * @desc    Clear true multi-agent system cache
 * @access  Private
 */
router.post('/clear-true-multi-agent-cache',
  authenticateToken,
  async (req, res) => {
    try {
      trueMultiAgentSystem.clearCache();
      
      res.json({
        success: true,
        message: 'True Multi-Agent cache cleared successfully',
        metadata: {
          timestamp: new Date().toISOString(),
          system: 'TrueMultiAgentSystem'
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

export default router;
