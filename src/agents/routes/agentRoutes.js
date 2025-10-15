// ====================== AGENT SYSTEM ROUTES ===================

import express from 'express';
import SimpleAgentSystem from '../core/SimpleAgentSystem.js';
import { authenticateToken } from '../../shared/middleware/auth.js';
import { rateLimiter } from '../../shared/middleware/rateLimiter.js';
// import { validateRequest } from '../../shared/middleware/validation.js'; // Not used in this file
import { auditMiddleware } from '../../shared/middleware/auditMiddleware.js';

const router = express.Router();
const agentSystem = new SimpleAgentSystem();

// ====================== WORKFLOW EXECUTION ROUTES =============

/**
 * @route   POST /api/v1/agents/execute-workflow
 * @desc    Execute complete multi-agent workflow
 * @access  Private
 * @body    { topic: string, domain?: string, options?: Object }
 */
router.post('/execute-workflow',
  authenticateToken,
  rateLimiter('agent_workflow', 5, 60), // 5 workflows per minute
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

      console.log(`🚀 Starting workflow for user: ${userId}, topic: ${topic}`);

      const result = await agentSystem.executeWorkflow(userId, topic, {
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
      console.error('Workflow execution error:', error);
      res.status(500).json({
        success: false,
        error: 'Workflow execution failed',
      });
    }
  }
);

/**
 * @route   POST /api/v1/agents/execute-quick-workflow
 * @desc    Execute quick content creation workflow
 * @access  Private
 * @body    { topic: string }
 */
router.post('/execute-quick-workflow',
  authenticateToken,
  rateLimiter('agent_workflow', 10, 60), // 10 quick workflows per minute
  auditMiddleware(),
  async (req, res) => {
    try {
      const { topic } = req.body;
      const userId = req.user.id;

      if (!topic) {
        return res.status(400).json({
          success: false,
          error: 'Topic is required',
        });
      }

      console.log(`⚡ Starting quick workflow for user: ${userId}, topic: ${topic}`);

      const result = await agentSystem.executeQuickWorkflow(userId, topic);

      if (result.success) {
        res.json({
          success: true,
          data: result.data,
          workflowType: result.workflowType,
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error,
        });
      }

    } catch (error) {
      console.error('Quick workflow execution error:', error);
      res.status(500).json({
        success: false,
        error: 'Quick workflow execution failed',
      });
    }
  }
);

/**
 * @route   POST /api/v1/agents/execute-trend-workflow
 * @desc    Execute trend research workflow
 * @access  Private
 * @body    { domain: string }
 */
router.post('/execute-trend-workflow',
  authenticateToken,
  rateLimiter('agent_workflow', 5, 60), // 5 trend workflows per minute
  auditMiddleware(),
  async (req, res) => {
    try {
      const { domain } = req.body;
      const userId = req.user.id;

      if (!domain) {
        return res.status(400).json({
          success: false,
          error: 'Domain is required',
        });
      }

      console.log(`📊 Starting trend workflow for user: ${userId}, domain: ${domain}`);

      const result = await agentSystem.executeTrendWorkflow(userId, domain);

      if (result.success) {
        res.json({
          success: true,
          data: result.data,
          workflowType: result.workflowType,
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error,
        });
      }

    } catch (error) {
      console.error('Trend workflow execution error:', error);
      res.status(500).json({
        success: false,
        error: 'Trend workflow execution failed',
      });
    }
  }
);

// ====================== INDIVIDUAL AGENT ROUTES ===============

/**
 * @route   POST /api/v1/agents/execute-agent
 * @desc    Execute a specific agent
 * @access  Private
 * @body    { agentName: string, input: Object }
 */
router.post('/execute-agent',
  authenticateToken,
  rateLimiter('agent_execution', 20, 60), // 20 agent executions per minute
  auditMiddleware(),
  async (req, res) => {
    try {
      const { agentName, input } = req.body;
      const userId = req.user.id;

      if (!agentName) {
        return res.status(400).json({
          success: false,
          error: 'Agent name is required',
        });
      }

      console.log(`🤖 Executing agent: ${agentName} for user: ${userId}`);

      const result = await agentSystem.executeAgent(agentName, {
        userId,
        ...input,
      });

      if (result.success) {
        res.json({
          success: true,
          data: result.data,
          agent: result.agent,
          timestamp: result.timestamp,
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error,
          agent: result.agent,
          timestamp: result.timestamp,
        });
      }

    } catch (error) {
      console.error('Agent execution error:', error);
      res.status(500).json({
        success: false,
        error: 'Agent execution failed',
      });
    }
  }
);

// ====================== USER CONTEXT ROUTES ===================

/**
 * @route   GET /api/v1/agents/user-context/:userId
 * @desc    Get user context
 * @access  Private
 */
router.get('/user-context/:userId',
  authenticateToken,
  auditMiddleware(),
  async (req, res) => {
    try {
      const { userId } = req.params;

      if (req.user.id !== userId) {
        return res.status(403).json({
          success: false,
          error: 'Access denied',
        });
      }

      const context = await agentSystem.getUserContext(userId);

      res.json({
        success: true,
        data: context,
      });

    } catch (error) {
      console.error('User context retrieval error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve user context',
      });
    }
  }
);

/**
 * @route   PUT /api/v1/agents/user-context/:userId
 * @desc    Update user context
 * @access  Private
 * @body    { context: Object }
 */
router.put('/user-context/:userId',
  authenticateToken,
  auditMiddleware(),
  async (req, res) => {
    try {
      const { userId } = req.params;
      const { context } = req.body;

      if (req.user.id !== userId) {
        return res.status(403).json({
          success: false,
          error: 'Access denied',
        });
      }

      if (!context) {
        return res.status(400).json({
          success: false,
          error: 'Context is required',
        });
      }

      const result = await agentSystem.updateUserContext(userId, context);

      res.json({
        success: true,
        data: result,
      });

    } catch (error) {
      console.error('User context update error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update user context',
      });
    }
  }
);

// ====================== AGENT INFORMATION ROUTES ==============

/**
 * @route   GET /api/v1/agents/available-agents
 * @desc    Get list of available agents
 * @access  Private
 */
router.get('/available-agents',
  authenticateToken,
  async (req, res) => {
    try {
      const agents = agentSystem.getAvailableAgents();

      res.json({
        success: true,
        data: agents,
      });

    } catch (error) {
      console.error('Available agents retrieval error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve available agents',
      });
    }
  }
);

/**
 * @route   GET /api/v1/agents/workflow-templates
 * @desc    Get available workflow templates
 * @access  Private
 */
router.get('/workflow-templates',
  authenticateToken,
  async (req, res) => {
    try {
      const templates = agentSystem.getWorkflowTemplates();

      res.json({
        success: true,
        data: templates,
      });

    } catch (error) {
      console.error('Workflow templates retrieval error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve workflow templates',
      });
    }
  }
);

// ====================== WORKFLOW STATUS ROUTES =================

/**
 * @route   GET /api/v1/agents/workflow-status/:workflowId
 * @desc    Get workflow status
 * @access  Private
 */
router.get('/workflow-status/:workflowId',
  authenticateToken,
  async (req, res) => {
    try {
      const { workflowId } = req.params;
      const userId = req.user.id;

      const status = await agentSystem.getWorkflowStatus(workflowId);

      // Check if user has access to this workflow
      if (status.userId !== userId) {
        return res.status(403).json({
          success: false,
          error: 'Access denied',
        });
      }

      res.json({
        success: true,
        data: status,
      });

    } catch (error) {
      console.error('Workflow status retrieval error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve workflow status',
      });
    }
  }
);

// ====================== CONTENT CREATION ROUTES =================

/**
 * @route   POST /api/v1/agents/create-content
 * @desc    Create content using multi-agent system
 * @access  Private
 * @body    { topic: string, domain?: string, platforms?: string[], options?: Object }
 */
router.post('/create-content',
  authenticateToken,
  rateLimiter('content_creation', 3, 60), // 3 content creations per minute
  auditMiddleware(),
  async (req, res) => {
    try {
      const { topic, domain, platforms = ['facebook', 'instagram'], options = {} } = req.body;
      const userId = req.user.id;

      if (!topic) {
        return res.status(400).json({
          success: false,
          error: 'Topic is required',
        });
      }

      console.log(`🎨 Creating content for user: ${userId}, topic: ${topic}`);

      // Execute full workflow
      const workflowResult = await agentSystem.executeWorkflow(userId, topic, {
        domain,
        platforms,
        ...options,
      });

      if (!workflowResult.success) {
        return res.status(500).json({
          success: false,
          error: workflowResult.error,
        });
      }

      // Extract final content from workflow result
      const finalContent = workflowResult.data.content?.validatedContent || [];
      const approvedContent = workflowResult.data.review?.finalApproval?.approvedContent || [];

      res.json({
        success: true,
        data: {
          content: finalContent,
          approvedContent: approvedContent,
          workflow: workflowResult.data,
        },
        metadata: {
          totalContent: finalContent.length,
          approvedContent: approvedContent.length,
          workflowDuration: workflowResult.metadata.duration,
        },
      });

    } catch (error) {
      console.error('Content creation error:', error);
      res.status(500).json({
        success: false,
        error: 'Content creation failed',
      });
    }
  }
);

// ====================== TREND RESEARCH ROUTES ==================

/**
 * @route   POST /api/v1/agents/research-trends
 * @desc    Research trends for a domain
 * @access  Private
 * @body    { domain: string, topic?: string }
 */
router.post('/research-trends',
  authenticateToken,
  rateLimiter('trend_research', 5, 60), // 5 trend researches per minute
  auditMiddleware(),
  async (req, res) => {
    try {
      const { domain, topic } = req.body;
      const userId = req.user.id;

      if (!domain) {
        return res.status(400).json({
          success: false,
          error: 'Domain is required',
        });
      }

      console.log(`📊 Researching trends for user: ${userId}, domain: ${domain}`);

      // Execute trend workflow
      const result = await agentSystem.executeTrendWorkflow(userId, domain);

      if (!result.success) {
        return res.status(500).json({
          success: false,
          error: result.error,
        });
      }

      // Extract trends from result
      const trends = result.data.trends || [];

      res.json({
        success: true,
        data: {
          trends,
          domain,
          totalTrends: trends.length,
        },
        metadata: {
          researchTime: new Date().toISOString(),
          domain,
        },
      });

    } catch (error) {
      console.error('Trend research error:', error);
      res.status(500).json({
        success: false,
        error: 'Trend research failed',
      });
    }
  }
);

// ====================== HEALTH CHECK ROUTES ====================

/**
 * @route   GET /api/v1/agents/health
 * @desc    Check agent system health
 * @access  Private
 */
router.get('/health',
  authenticateToken,
  async (req, res) => {
    try {
      const health = {
        status: 'healthy',
        agents: agentSystem.getAvailableAgents().length,
        workflows: agentSystem.getWorkflowTemplates().length,
        timestamp: new Date().toISOString(),
      };

      res.json({
        success: true,
        data: health,
      });

    } catch (error) {
      console.error('Agent health check error:', error);
      res.status(500).json({
        success: false,
        error: 'Agent system health check failed',
      });
    }
  }
);

// ====================== EXPORT ==================================

export default router;
