// ====================== SIMPLE AGENT SYSTEM =================

import { TrendResearchAgent } from "../agents/TrendResearchAgent.js";
import { ContentStrategyAgent } from "../agents/ContentStrategyAgent.js";
import { ContentCreationAgent } from "../agents/ContentCreationAgent.js";
import { QualityReviewAgent } from "../agents/QualityReviewAgent.js";
import { UserContextManager } from "../managers/UserContextManager.js";

// ====================== SIMPLE AGENT SYSTEM CLASS ======================

class SimpleAgentSystem {
  constructor() {
    this.agents = {
      trendResearch: new TrendResearchAgent(),
      contentStrategy: new ContentStrategyAgent(),
      contentCreation: new ContentCreationAgent(),
      qualityReview: new QualityReviewAgent(),
    };
    
    this.managers = {
      userContext: new UserContextManager(),
    };
  }

  // ====================== MAIN EXECUTION METHODS ================

  /**
   * Execute the complete multi-agent workflow
   * @param {string} userId - User ID
   * @param {string} topic - Selected topic
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} - Workflow results
   */
  async executeWorkflow(userId, topic, options = {}) {
    try {
      console.log(`🚀 Starting simple multi-agent workflow for user: ${userId}, topic: ${topic}`);
      
      const startTime = new Date().toISOString();
      
      // Step 1: Get user context
      console.log('📋 Step 1: Getting user context...');
      const userContext = await this.managers.userContext.getContext({ userId }, options);
      
      // Step 2: Research trends
      console.log('🔍 Step 2: Researching trends...');
      const trends = await this.agents.trendResearch.discoverTrends(
        options.domain || 'general',
        topic,
        userContext
      );
      
      // Step 3: Create content strategy
      console.log('📊 Step 3: Creating content strategy...');
      const strategyState = {
        userId,
        topic,
        domain: options.domain || 'general',
        trends,
        userContext,
        messages: [], // Initialize messages array
        status: 'running',
        metadata: {
          startTime: new Date().toISOString(),
          options
        },
        ...options
      };
      const strategy = await this.agents.contentStrategy.execute(strategyState);
      
      // Step 4: Generate content
      console.log('✍️ Step 4: Generating content...');
      const contentState = {
        ...strategy,
        userContext,
        messages: strategy.messages || [],
        status: 'running',
        metadata: {
          ...strategy.metadata,
          step: 'content_creation'
        },
        ...options
      };
      const content = await this.agents.contentCreation.execute(contentState);
      
      // Step 5: Quality review
      console.log('🔍 Step 5: Quality review...');
      const reviewState = {
        ...content,
        userContext,
        messages: content.messages || [],
        status: 'running',
        metadata: {
          ...content.metadata,
          step: 'quality_review'
        },
        ...options
      };
      const review = await this.agents.qualityReview.execute(reviewState);
      
      const endTime = new Date().toISOString();
      
      console.log(`✅ Simple workflow completed for user: ${userId}`);
      
      return {
        success: true,
        data: {
          userContext,
          trends,
          strategy,
          content,
          review,
          workflow: {
            status: 'completed',
            startTime,
            endTime,
            duration: this.calculateDuration(startTime, endTime)
          }
        },
        metadata: {
          userId,
          topic,
          domain: options.domain,
          startTime,
          endTime,
          duration: this.calculateDuration(startTime, endTime),
        },
      };

    } catch (error) {
      console.error(`❌ Simple workflow failed for user: ${userId}:`, error);
      return {
        success: false,
        error: error.message,
        metadata: {
          userId,
          topic,
          errorTime: new Date().toISOString(),
        },
      };
    }
  }

  /**
   * Execute a specific agent
   * @param {string} agentName - Name of the agent to execute
   * @param {string} userId - User ID
   * @param {Object} input - Input data for the agent
   * @returns {Promise<Object>} - Agent execution results
   */
  async executeAgent(agentName, userId, input) {
    try {
      if (!this.agents[agentName]) {
        throw new Error(`Agent '${agentName}' not found`);
      }

      const agent = this.agents[agentName];
      const result = await agent.execute(input);

      return {
        success: true,
        data: result,
        metadata: {
          agent: agentName,
          userId,
          timestamp: new Date().toISOString(),
        },
      };

    } catch (error) {
      console.error(`❌ Agent execution failed:`, error);
      return {
        success: false,
        error: error.message,
        metadata: {
          agent: agentName,
          userId,
          errorTime: new Date().toISOString(),
        },
      };
    }
  }

  /**
   * Create AI-generated content
   * @param {string} userId - User ID
   * @param {Object} contentRequest - Content creation request
   * @returns {Promise<Object>} - Generated content
   */
  async createContent(userId, contentRequest) {
    try {
      console.log(`🎨 Creating content for user: ${userId}`);
      
      const { topic, domain, platform, userContext } = contentRequest;
      
      // Get user context if not provided
      const context = userContext || await this.managers.userContext.getContext({ userId });
      
      // Create content strategy
      const strategyState = {
        userId,
        topic,
        domain,
        trends: [{ name: topic, relevance: 1.0, source: 'user_input' }],
        userContext: context,
        platform,
        messages: [],
        status: 'running',
        metadata: {
          startTime: new Date().toISOString(),
          platform,
          domain
        }
      };
      const strategy = await this.agents.contentStrategy.execute(strategyState);
      
      // Generate content
      const contentState = {
        ...strategy,
        userContext: context,
        platform,
        domain,
        messages: strategy.messages || [],
        status: 'running',
        metadata: {
          ...strategy.metadata,
          step: 'content_creation'
        }
      };
      const content = await this.agents.contentCreation.execute(contentState);
      
      // Review content
      const reviewState = {
        ...content,
        userContext: context,
        platform,
        domain,
        messages: content.messages || [],
        status: 'running',
        metadata: {
          ...content.metadata,
          step: 'quality_review'
        }
      };
      const review = await this.agents.qualityReview.execute(reviewState);
      
      return {
        success: true,
        data: {
          content,
          strategy,
          review,
          metadata: {
            userId,
            topic,
            domain,
            platform,
            timestamp: new Date().toISOString(),
          },
        },
      };

    } catch (error) {
      console.error(`❌ Content creation failed:`, error);
      return {
        success: false,
        error: error.message,
        metadata: {
          userId,
          errorTime: new Date().toISOString(),
        },
      };
    }
  }

  /**
   * Get workflow status
   * @param {string} workflowId - Workflow ID
   * @returns {Object} - Workflow status
   */
  getWorkflowStatus(workflowId) {
    // Simple workflow status implementation
    return {
      workflowId,
      status: 'completed',
      timestamp: new Date().toISOString(),
    };
  }

  // ====================== UTILITY METHODS ======================

  /**
   * Calculate duration between two timestamps
   * @param {string} startTime - Start timestamp
   * @param {string} endTime - End timestamp
   * @returns {string} - Duration in human-readable format
   */
  calculateDuration(startTime, endTime) {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const duration = end - start;
    
    if (duration < 1000) {
      return `${duration}ms`;
    } else if (duration < 60000) {
      return `${Math.round(duration / 1000)}s`;
    } else {
      return `${Math.round(duration / 60000)}m ${Math.round((duration % 60000) / 1000)}s`;
    }
  }

  /**
   * Get system information
   * @returns {Object} - System information
   */
  getSystemInfo() {
    return {
      name: 'Simple Agent System',
      version: '1.0.0',
      agents: Object.keys(this.agents),
      managers: Object.keys(this.managers),
      capabilities: [
        'trend_research',
        'content_strategy',
        'content_creation',
        'quality_review',
        'user_context_management'
      ],
    };
  }
}

export default SimpleAgentSystem;
