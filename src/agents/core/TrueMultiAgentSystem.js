// ====================== TRUE MULTI-AGENT SYSTEM ======================

import { TrendResearchAgent } from "../agents/TrendResearchAgent.js";
import { ContentStrategyAgent } from "../agents/ContentStrategyAgent.js";
import { ContentCreationAgent } from "../agents/ContentCreationAgent.js";
import { QualityReviewAgent } from "../agents/QualityReviewAgent.js";
import { UserContextManager } from "../managers/UserContextManager.js";

// ====================== TRUE MULTI-AGENT SYSTEM CLASS ======================

class TrueMultiAgentSystem {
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
    
    // Performance optimization settings
    this.cache = new Map();
    this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
    this.workflowState = new Map();
    this.trueMultiAgentMode = true;
  }

  // ====================== TRUE MULTI-AGENT WORKFLOW ================

  /**
   * Execute TRUE multi-agent workflow (n8n-like sequential execution)
   * @param {string} userId - User ID
   * @param {string} topic - Selected topic
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} - True multi-agent workflow results
   */
  async executeTrueMultiAgentWorkflow(userId, topic, options = {}) {
    const startTime = Date.now();
    const workflowId = `workflow_${userId}_${Date.now()}`;
    
    try {
      console.log(`🤖 Starting TRUE Multi-Agent Workflow: ${workflowId}`);
      console.log(`   Topic: ${topic}`);
      console.log(`   User: ${userId}`);
      console.log(`   Options:`, options);
      
      // Initialize workflow state
      let workflowState = {
        workflowId,
        userId,
        topic,
        domain: options.domain || 'general',
        platforms: options.platforms || ['facebook', 'instagram'],
        businessName: options.businessName || 'Your Business',
        status: 'initialized',
        startTime: new Date().toISOString(),
        messages: [],
        metadata: {
          options,
          agentExecutions: [],
          stateTransitions: []
        }
      };
      
      // Step 1: Get User Context (Real Agent Communication)
      console.log(`\n📋 Step 1: Getting User Context...`);
      const userContext = await this.getUserContextWithFallback(userId, options);
      workflowState.userContext = userContext;
      workflowState.messages.push({
        role: 'system',
        agent: 'UserContextManager',
        message: 'User context retrieved successfully',
        timestamp: new Date().toISOString()
      });
      
      // Step 2: Trend Research Agent (Real Agent Execution)
      console.log(`\n🔍 Step 2: Executing Trend Research Agent...`);
      const trendState = {
        ...workflowState,
        status: 'trend_research',
        messages: [...workflowState.messages],
        userId,
        topic,
        domain: userContext.domain
      };
      
      const trendResult = await this.agents.trendResearch.execute(trendState);
      workflowState = {
        ...workflowState,
        ...trendResult,
        status: 'trends_discovered',
        trends: trendResult.trends || [],
        metadata: {
          ...workflowState.metadata,
          agentExecutions: [
            ...workflowState.metadata.agentExecutions,
            {
              agent: 'TrendResearchAgent',
              status: trendResult.status || 'completed',
              timestamp: new Date().toISOString(),
              trendsFound: trendResult.trends?.length || 0,
              error: trendResult.error || null
            }
          ]
        }
      };
      
      console.log(`   ✅ Trend Research completed: ${trendResult.trends?.length || 0} trends found`);
      
      // Step 3: Content Strategy Agent (Real Agent Execution with Trend Data)
      console.log(`\n📊 Step 3: Executing Content Strategy Agent...`);
      const strategyState = {
        ...workflowState,
        status: 'content_strategy',
        messages: [...workflowState.messages],
        userId,
        topic,
        domain: userContext.domain,
        trends: workflowState.trends || []
      };
      
      const strategyResult = await this.agents.contentStrategy.execute(strategyState);
      workflowState = {
        ...workflowState,
        ...strategyResult,
        status: 'strategy_created',
        strategy: strategyResult.strategy || null,
        metadata: {
          ...workflowState.metadata,
          agentExecutions: [
            ...workflowState.metadata.agentExecutions,
            {
              agent: 'ContentStrategyAgent',
              status: 'completed',
              timestamp: new Date().toISOString(),
              strategiesCreated: strategyResult.strategy?.optimizedPrompts?.length || 0
            }
          ]
        }
      };
      
      console.log(`   ✅ Content Strategy completed: ${strategyResult.strategy?.optimizedPrompts?.length || 0} strategies created`);
      
      // Step 4: Content Creation Agent (Real Agent Execution with Strategy Data)
      console.log(`\n✍️ Step 4: Executing Content Creation Agent...`);
      const contentState = {
        ...workflowState,
        status: 'content_creation',
        messages: [...workflowState.messages],
        userId,
        topic,
        domain: userContext.domain,
        trends: workflowState.trends || [],
        strategy: workflowState.strategy || null
      };
      
      const contentResult = await this.agents.contentCreation.execute(contentState);
      workflowState = {
        ...workflowState,
        ...contentResult,
        status: 'content_created',
        content: contentResult.content || null,
        metadata: {
          ...workflowState.metadata,
          agentExecutions: [
            ...workflowState.metadata.agentExecutions,
            {
              agent: 'ContentCreationAgent',
              status: 'completed',
              timestamp: new Date().toISOString(),
              contentCreated: contentResult.content?.validatedContent?.length || 0
            }
          ]
        }
      };
      
      console.log(`   ✅ Content Creation completed: ${contentResult.content?.validatedContent?.length || 0} content pieces created`);
      
      // Step 5: Quality Review Agent (Real Agent Execution with Content Data)
      console.log(`\n🔍 Step 5: Executing Quality Review Agent...`);
      const reviewState = {
        ...workflowState,
        status: 'quality_review',
        messages: [...workflowState.messages],
        userId,
        topic,
        domain: userContext.domain,
        trends: workflowState.trends || [],
        strategy: workflowState.strategy || null,
        content: workflowState.content || null
      };
      
      const reviewResult = await this.agents.qualityReview.execute(reviewState);
      workflowState = {
        ...workflowState,
        ...reviewResult,
        status: 'workflow_completed',
        review: reviewResult.review || null,
        metadata: {
          ...workflowState.metadata,
          agentExecutions: [
            ...workflowState.metadata.agentExecutions,
            {
              agent: 'QualityReviewAgent',
              status: 'completed',
              timestamp: new Date().toISOString(),
              qualityScore: reviewResult.review?.qualityScore || 0
            }
          ]
        }
      };
      
      console.log(`   ✅ Quality Review completed: Quality score ${reviewResult.review?.qualityScore || 0}/10`);
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Final workflow state
      workflowState.endTime = new Date().toISOString();
      workflowState.duration = duration;
      workflowState.messages.push({
        role: 'system',
        agent: 'TrueMultiAgentSystem',
        message: `Workflow completed successfully in ${duration}ms`,
        timestamp: new Date().toISOString()
      });
      
      console.log(`\n🎉 TRUE Multi-Agent Workflow completed in ${duration}ms`);
      console.log(`   - Trends discovered: ${workflowState.trends?.length || 0}`);
      console.log(`   - Strategies created: ${workflowState.strategy?.optimizedPrompts?.length || 0}`);
      console.log(`   - Content generated: ${workflowState.content?.validatedContent?.length || 0}`);
      console.log(`   - Quality score: ${workflowState.review?.qualityScore || 0}/10`);
      
      return {
        success: true,
        data: {
          workflowId,
          userContext: workflowState.userContext,
          trends: workflowState.trends,
          strategy: workflowState.strategy,
          content: workflowState.content,
          review: workflowState.review,
          workflow: {
            status: 'completed',
            startTime: workflowState.startTime,
            endTime: workflowState.endTime,
            duration: `${duration}ms`,
            mode: 'true-multi-agent',
            agentExecutions: workflowState.metadata.agentExecutions
          }
        },
        metadata: {
          userId,
          topic,
          workflowId,
          duration: `${duration}ms`,
          mode: 'true-multi-agent',
          performance: {
            agentsExecuted: workflowState.metadata.agentExecutions.length,
            stateTransitions: workflowState.metadata.stateTransitions.length,
            trueMultiAgent: true,
            sequentialExecution: true
          }
        }
      };

    } catch (error) {
      console.error(`❌ TRUE Multi-Agent Workflow failed:`, error);
      return {
        success: false,
        error: error.message,
        metadata: {
          userId,
          topic,
          workflowId,
          errorTime: new Date().toISOString(),
          mode: 'true-multi-agent'
        }
      };
    }
  }

  /**
   * Execute individual agent with proper state management
   * @param {string} agentName - Name of the agent
   * @param {Object} state - Current workflow state
   * @returns {Promise<Object>} - Agent execution result
   */
  async executeIndividualAgent(agentName, state) {
    try {
      if (!this.agents[agentName]) {
        throw new Error(`Agent '${agentName}' not found`);
      }

      console.log(`🤖 Executing ${agentName} with state:`, {
        status: state.status,
        messages: state.messages?.length || 0,
        hasTrends: !!state.trends,
        hasStrategy: !!state.strategy,
        hasContent: !!state.content
      });

      const agent = this.agents[agentName];
      const result = await agent.execute(state);

      console.log(`✅ ${agentName} completed successfully`);

      return {
        success: true,
        data: result,
        metadata: {
          agent: agentName,
          timestamp: new Date().toISOString(),
          stateTransition: `${state.status} → ${result.status}`
        }
      };

    } catch (error) {
      console.error(`❌ ${agentName} execution failed:`, error);
      return {
        success: false,
        error: error.message,
        metadata: {
          agent: agentName,
          errorTime: new Date().toISOString()
        }
      };
    }
  }

  // ====================== USER CONTEXT MANAGEMENT =====================

  async getUserContextWithFallback(userId, options) {
    const cacheKey = `user_${userId}`;
    
    // Check cache first
    if (this.cache.has(cacheKey)) {
      console.log('📋 Using cached user context');
      return this.cache.get(cacheKey);
    }
    
    try {
      // Try to get real user context with timeout
      const contextPromise = this.managers.userContext.getContext({ userId }, options);
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Context fetch timeout')), 2000)
      );
      
      const context = await Promise.race([contextPromise, timeoutPromise]);
      this.cache.set(cacheKey, context);
      return context;
    } catch (error) {
      console.warn('Using fallback user context:', error.message);
      
      // Use fallback context for true multi-agent execution
      const fallbackContext = {
        userId,
        businessName: options.businessName || 'Your Business',
        domain: options.domain || 'general',
        email: 'user@example.com',
        brandVoice: {
          tone: options.tone || 'professional',
          style: 'informative',
          personality: 'helpful',
          values: ['quality', 'innovation'],
          language: 'english',
          formality: 'semi-formal'
        },
        targetAudience: {
          demographics: {
            ageRange: '25-45',
            gender: 'all',
            location: 'global',
            income: 'middle-class'
          },
          psychographics: {
            interests: ['technology', 'business'],
            values: ['innovation', 'quality'],
            lifestyle: 'professional'
          },
          painPoints: [
            'staying updated with trends',
            'finding relevant information'
          ],
          contentPreferences: {
            formats: ['text', 'images', 'videos'],
            topics: ['industry insights', 'trends'],
            frequency: 'daily'
          }
        },
        socialMediaProfiles: {
          facebook: { isConnected: false },
          instagram: { isConnected: false }
        },
        contentPreferences: {
          formats: ['text', 'images'],
          topics: ['industry trends'],
          tone: options.tone || 'professional',
          length: 'medium',
          frequency: 'daily',
          platforms: options.platforms || ['facebook', 'instagram'],
          hashtags: true,
          callToAction: true
        },
        postingSchedule: {
          frequency: 'daily',
          times: ['9:00', '13:00', '17:00'],
          days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
          platforms: {
            facebook: { enabled: true, times: ['9:00', '17:00'] },
            instagram: { enabled: true, times: ['13:00'] }
          }
        },
        engagementHistory: {
          averageEngagement: 0.05,
          bestPerformingContent: [],
          engagementTrends: [],
          audienceGrowth: 0,
          lastUpdated: new Date().toISOString()
        },
        performanceMetrics: {
          reach: 0,
          impressions: 0,
          clicks: 0,
          conversions: 0,
          costPerClick: 0,
          returnOnInvestment: 0,
          lastUpdated: new Date().toISOString()
        },
        metadata: {
          lastUpdated: new Date().toISOString(),
          contextVersion: '1.0',
          mode: 'fallback'
        }
      };
      
      this.cache.set(cacheKey, fallbackContext);
      return fallbackContext;
    }
  }

  // ====================== WORKFLOW STATE MANAGEMENT =====================

  getWorkflowState(workflowId) {
    return this.workflowState.get(workflowId);
  }

  setWorkflowState(workflowId, state) {
    this.workflowState.set(workflowId, state);
  }

  clearWorkflowState(workflowId) {
    this.workflowState.delete(workflowId);
  }

  // ====================== CACHE MANAGEMENT ======================

  clearCache() {
    this.cache.clear();
    this.workflowState.clear();
    console.log('🧹 True Multi-Agent cache cleared');
  }

  getCacheStats() {
    return {
      cacheSize: this.cache.size,
      workflowStates: this.workflowState.size,
      memoryUsage: process.memoryUsage(),
      cacheKeys: Array.from(this.cache.keys())
    };
  }

  // ====================== SYSTEM INFO ==========================

  getSystemInfo() {
    return {
      name: 'True Multi-Agent System',
      version: '1.0.0',
      agents: Object.keys(this.agents),
      managers: Object.keys(this.managers),
      capabilities: [
        'true_multi_agent_workflow',
        'sequential_agent_execution',
        'state_management',
        'agent_communication',
        'n8n_like_workflow',
        'trend_research',
        'content_strategy',
        'content_creation',
        'quality_review'
      ],
      workflow: {
        type: 'sequential',
        agents: ['TrendResearchAgent', 'ContentStrategyAgent', 'ContentCreationAgent', 'QualityReviewAgent'],
        stateManagement: true,
        agentCommunication: true,
        n8nLike: true
      }
    };
  }
}

export default TrueMultiAgentSystem;
