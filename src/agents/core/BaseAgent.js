// ====================== BASE AGENT CLASS =======================

import { ChatOpenAI } from "@langchain/openai";
import { UserContextManager } from "../managers/UserContextManager.js";

// ====================== BASE AGENT CLASS =======================

export class BaseAgent {
  constructor(config) {
    this.name = config.name;
    this.description = config.description;
    this.capabilities = config.capabilities || [];
    this.tools = config.tools || [];
    
    // Initialize LLM
    this.llm = new ChatOpenAI({
      modelName: process.env.OPENAI_MODEL || "gpt-4",
      temperature: 0.7,
      maxTokens: 2000,
      openAIApiKey: process.env.OPENAI_API_KEY,
    });
    
    // Initialize user context manager
    this.userContextManager = new UserContextManager();
    
    // Agent state
    this.state = {
      isActive: false,
      currentTask: null,
      lastExecution: null,
      executionCount: 0,
      successRate: 0,
    };
  }

  // ====================== CORE METHODS =========================

  /**
   * Execute the agent's main functionality
   * @param {Object} state - Current workflow state
   * @returns {Promise<Object>} - Updated state
   */
  async execute(state) {
    try {
      this.state.isActive = true;
      this.state.currentTask = state;
      this.state.executionCount++;
      
      console.log(`🤖 ${this.name}: Starting execution`);
      
      // Pre-execution validation
      await this.validateInput(state);
      
      // Execute agent-specific logic
      const result = await this.executeLogic(state);
      
      // Post-execution processing
      await this.postExecutionProcessing(result);
      
      this.state.isActive = false;
      this.state.lastExecution = new Date().toISOString();
      this.state.successRate = this.calculateSuccessRate();
      
      console.log(`✅ ${this.name}: Execution completed successfully`);
      
      return result;
      
    } catch (error) {
      this.state.isActive = false;
      this.state.lastExecution = new Date().toISOString();
      
      console.error(`❌ ${this.name}: Execution failed:`, error);
      
      return {
        ...state,
        status: "error",
        error: error.message,
        agent: this.name,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Agent-specific execution logic (to be implemented by subclasses)
   * @param {Object} state - Current workflow state
   * @returns {Promise<Object>} - Updated state
   */
  async executeLogic(state) {
    throw new Error(`executeLogic method must be implemented by ${this.name}`);
  }

  // ====================== VALIDATION METHODS ===================

  async validateInput(state) {
    if (!state) {
      throw new Error("State is required for agent execution");
    }
    
    if (!state.userId) {
      throw new Error("UserId is required for agent execution");
    }
    
    // Agent-specific validation
    await this.validateAgentSpecificInput(state);
  }

  async validateAgentSpecificInput(state) {
    // To be implemented by subclasses
  }

  // ====================== UTILITY METHODS ======================

  async getUserContext(userId) {
    return await this.userContextManager.getContext({ userId });
  }

  async updateUserContext(userId, context) {
    return await this.userContextManager.updateContext(userId, context);
  }

  async postExecutionProcessing(result) {
    // Log execution
    console.log(`📊 ${this.name}: Execution completed`);
    
    // Update metrics
    this.updateMetrics(result);
    
    // Cleanup if needed
    await this.cleanup();
  }

  updateMetrics(result) {
    // Update success rate
    if (result.status !== "error") {
      this.state.successRate = (this.state.successRate * (this.state.executionCount - 1) + 1) / this.state.executionCount;
    } else {
      this.state.successRate = (this.state.successRate * (this.state.executionCount - 1)) / this.state.executionCount;
    }
  }

  calculateSuccessRate() {
    return this.state.successRate;
  }

  async cleanup() {
    // Cleanup resources if needed
  }

  // ====================== TOOL MANAGEMENT ======================

  async useTool(toolName, input) {
    const tool = this.tools.find(t => t.name === toolName);
    if (!tool) {
      throw new Error(`Tool ${toolName} not found`);
    }
    
    try {
      return await tool.execute(input);
    } catch (error) {
      console.error(`❌ Tool ${toolName} failed:`, error);
      throw error;
    }
  }

  // ====================== LLM INTERACTION ======================

  async invokeLLM(prompt, options = {}) {
    try {
      const response = await this.llm.invoke(prompt, options);
      return response.content;
    } catch (error) {
      console.error(`❌ LLM invocation failed:`, error);
      throw error;
    }
  }

  async invokeLLMWithContext(prompt, context, options = {}) {
    const contextualPrompt = `
    Context: ${JSON.stringify(context)}
    
    ${prompt}
    `;
    
    return await this.invokeLLM(contextualPrompt, options);
  }

  // ====================== STATE MANAGEMENT =====================

  getState() {
    return {
      ...this.state,
      name: this.name,
      description: this.description,
      capabilities: this.capabilities,
      tools: this.tools.map(tool => tool.name),
    };
  }

  resetState() {
    this.state = {
      isActive: false,
      currentTask: null,
      lastExecution: null,
      executionCount: 0,
      successRate: 0,
    };
  }

  // ====================== ERROR HANDLING =======================

  handleError(error, context = {}) {
    console.error(`❌ ${this.name} Error:`, error);
    
    return {
      success: false,
      error: error.message,
      agent: this.name,
      context,
      timestamp: new Date().toISOString(),
    };
  }

  // ====================== LOGGING ==============================

  log(message, level = 'info') {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${this.name}: ${message}`;
    
    switch (level) {
      case 'error':
        console.error(logMessage);
        break;
      case 'warn':
        console.warn(logMessage);
        break;
      case 'debug':
        console.debug(logMessage);
        break;
      default:
        console.log(logMessage);
    }
  }

  // ====================== CONFIGURATION ========================

  updateConfiguration(config) {
    if (config.temperature !== undefined) {
      this.llm.temperature = config.temperature;
    }
    
    if (config.maxTokens !== undefined) {
      this.llm.maxTokens = config.maxTokens;
    }
    
    if (config.modelName !== undefined) {
      this.llm.modelName = config.modelName;
    }
  }

  getConfiguration() {
    return {
      name: this.name,
      description: this.description,
      capabilities: this.capabilities,
      tools: this.tools.map(tool => tool.name),
      llm: {
        modelName: this.llm.modelName,
        temperature: this.llm.temperature,
        maxTokens: this.llm.maxTokens,
      },
    };
  }
}
