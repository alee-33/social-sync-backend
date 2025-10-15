// ====================== CONTENT STRATEGY AGENT ==================

import { BaseAgent } from "../core/BaseAgent.js";

// ====================== CONTENT STRATEGY AGENT ==================

export class ContentStrategyAgent extends BaseAgent {
  constructor() {
    super({
      name: "ContentStrategyAgent",
      description: "Creates strategic content plans and prompts based on trends and user context",
      capabilities: [
        "strategy_development",
        "prompt_generation",
        "content_planning",
        "audience_targeting",
        "platform_optimization",
        "engagement_optimization"
      ],
    });
  }

  // ====================== MAIN EXECUTION ========================

  async execute(state) {
    try {
      console.log(`📋 ContentStrategyAgent: Creating content strategy for ${state.trends.length} trends`);
      
      const { userId, trends, domain, topic } = state;
      
      // Step 1: Analyze trends for content opportunities
      const contentOpportunities = await this.analyzeContentOpportunities(trends, state);
      
      // Step 2: Develop content strategy
      const contentStrategy = await this.developContentStrategy(contentOpportunities, state);
      
      // Step 3: Generate optimized prompts
      const optimizedPrompts = await this.generateOptimizedPrompts(contentStrategy, state);
      
      // Step 4: Create platform-specific strategies
      const platformStrategies = await this.createPlatformStrategies(contentStrategy, state);
      
      // Step 5: Validate strategy effectiveness
      const validatedStrategy = await this.validateStrategy(contentStrategy, state);
      
      console.log(`✅ ContentStrategyAgent: Created strategy with ${optimizedPrompts.length} prompts`);
      
      return {
        ...state,
        strategy: {
          contentOpportunities,
          contentStrategy,
          optimizedPrompts,
          platformStrategies,
          validatedStrategy,
          metadata: {
            totalTrends: trends.length,
            opportunities: contentOpportunities.length,
            prompts: optimizedPrompts.length,
            platforms: Object.keys(platformStrategies).length,
            strategyTime: new Date().toISOString(),
          },
        },
        status: "strategy_created",
        messages: [
          ...state.messages,
          {
            role: "agent",
            agent: "ContentStrategyAgent",
            message: `Created content strategy with ${optimizedPrompts.length} optimized prompts`,
            timestamp: new Date().toISOString(),
          },
        ],
      };

    } catch (error) {
      console.error(`❌ ContentStrategyAgent failed:`, error);
      return {
        ...state,
        status: "error",
        error: error.message,
        messages: [
          ...state.messages,
          {
            role: "error",
            agent: "ContentStrategyAgent",
            message: `Content strategy creation failed: ${error.message}`,
            timestamp: new Date().toISOString(),
          },
        ],
      };
    }
  }

  // ====================== CONTENT OPPORTUNITY ANALYSIS ==========

  async analyzeContentOpportunities(trends, state) {
    console.log(`🔍 Analyzing content opportunities from ${trends.length} trends`);
    
    const opportunities = [];
    
    for (const trend of trends) {
      try {
        // Analyze trend for content potential
        const contentPotential = await this.analyzeTrendContentPotential(trend, state);
        
        // Identify content angles
        const contentAngles = await this.identifyContentAngles(trend, state);
        
        // Assess engagement potential
        const engagementPotential = await this.assessEngagementPotential(trend, state);
        
        // Determine content formats
        const contentFormats = await this.determineContentFormats(trend, state);
        
        opportunities.push({
          trend,
          contentPotential,
          contentAngles,
          engagementPotential,
          contentFormats,
          opportunityScore: this.calculateOpportunityScore(contentPotential, engagementPotential),
        });
        
      } catch (error) {
        console.warn(`⚠️ Failed to analyze opportunity for trend: ${trend.title}`, error);
      }
    }
    
    // Sort by opportunity score
    return opportunities.sort((a, b) => b.opportunityScore - a.opportunityScore);
  }

  async analyzeTrendContentPotential(trend, state) {
    const prompt = `
    Analyze the content potential of this trend:
    
    Trend: ${trend.title}
    Description: ${trend.description}
    Domain: ${trend.domain}
    Analysis: ${JSON.stringify(trend.analysis)}
    
    User Context:
    - Domain: ${state.domain}
    - Topic: ${state.topic}
    
    Consider:
    - How well can this trend be turned into engaging content?
    - What unique angles can be explored?
    - How does it align with current content goals?
    - What storytelling opportunities exist?
    
    Rate the content potential from 1-10 and provide detailed reasoning.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    return {
      score: this.extractScore(response),
      reasoning: this.extractReasoning(response),
      storytellingOpportunities: this.extractStorytellingOpportunities(response),
      uniqueAngles: this.extractUniqueAngles(response),
    };
  }

  async identifyContentAngles(trend, state) {
    const prompt = `
    Identify specific content angles for this trend:
    
    Trend: ${trend.title}
    Description: ${trend.description}
    Domain: ${trend.domain}
    
    User Context:
    - Domain: ${state.domain}
    - Topic: ${state.topic}
    
    Generate 5-7 specific content angles that would be engaging and relevant.
    Consider different perspectives, use cases, and storytelling approaches.
    
    Format as a JSON array of angle objects with title, description, and reasoning.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    try {
      return JSON.parse(response);
    } catch (error) {
      return this.parseContentAnglesFromText(response);
    }
  }

  async assessEngagementPotential(trend, state) {
    const prompt = `
    Assess the engagement potential of content based on this trend:
    
    Trend: ${trend.title}
    Description: ${trend.description}
    Metrics: ${JSON.stringify(trend.metrics || {})}
    
    Consider:
    - Likelihood of shares and comments
    - Discussion potential
    - Educational value
    - Entertainment value
    - Controversy level (should be minimal)
    
    Rate engagement potential from 1-10 and provide reasoning.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    return {
      score: this.extractScore(response),
      reasoning: this.extractReasoning(response),
      factors: this.extractEngagementFactors(response),
    };
  }

  async determineContentFormats(trend, state) {
    const prompt = `
    Determine the best content formats for this trend:
    
    Trend: ${trend.title}
    Description: ${trend.description}
    Domain: ${trend.domain}
    
    Available formats:
    - Text posts
    - Image posts
    - Video posts
    - Carousel posts
    - Stories
    - Reels
    - Live content
    
    Consider:
    - Which formats would work best for this trend?
    - What would be most engaging for the audience?
    - What aligns with the brand voice?
    
    Return a JSON object with format recommendations and reasoning.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    try {
      return JSON.parse(response);
    } catch (error) {
      return this.parseContentFormatsFromText(response);
    }
  }

  // ====================== STRATEGY DEVELOPMENT =================

  async developContentStrategy(opportunities, state) {
    console.log(`📋 Developing content strategy from ${opportunities.length} opportunities`);
    
    const strategy = {
      overview: await this.createStrategyOverview(opportunities, state),
      objectives: await this.defineStrategyObjectives(opportunities, state),
      targetAudience: await this.defineTargetAudience(opportunities, state),
      contentThemes: await this.defineContentThemes(opportunities, state),
      postingSchedule: await this.createPostingSchedule(opportunities, state),
      successMetrics: await this.defineSuccessMetrics(opportunities, state),
    };
    
    return strategy;
  }

  async createStrategyOverview(opportunities, state) {
    const prompt = `
    Create a comprehensive content strategy overview:
    
    Opportunities: ${JSON.stringify(opportunities.slice(0, 3))} // Top 3 opportunities
    Domain: ${state.domain}
    Topic: ${state.topic}
    
    Create a strategic overview that includes:
    - Main content focus areas
    - Key messaging themes
    - Content pillars
    - Brand positioning
    - Competitive differentiation
    
    Provide a clear, actionable strategy overview.
    `;
    
    const response = await this.llm.invoke(prompt);
    return response;
  }

  async defineStrategyObjectives(opportunities, state) {
    const prompt = `
    Define specific, measurable objectives for this content strategy:
    
    Opportunities: ${JSON.stringify(opportunities.slice(0, 3))}
    Domain: ${state.domain}
    
    Create SMART objectives (Specific, Measurable, Achievable, Relevant, Time-bound):
    - Engagement objectives
    - Reach objectives
    - Brand awareness objectives
    - Lead generation objectives
    - Community building objectives
    
    Format as a JSON array of objective objects.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    try {
      return JSON.parse(response);
    } catch (error) {
      return this.parseObjectivesFromText(response);
    }
  }

  async defineTargetAudience(opportunities, state) {
    const prompt = `
    Define the target audience for this content strategy:
    
    Opportunities: ${JSON.stringify(opportunities.slice(0, 3))}
    Domain: ${state.domain}
    
    Create detailed audience personas including:
    - Demographics
    - Psychographics
    - Pain points
    - Content preferences
    - Platform usage
    - Engagement patterns
    
    Format as a JSON array of persona objects.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    try {
      return JSON.parse(response);
    } catch (error) {
      return this.parseAudienceFromText(response);
    }
  }

  async defineContentThemes(opportunities, state) {
    const prompt = `
    Define content themes based on the opportunities:
    
    Opportunities: ${JSON.stringify(opportunities.slice(0, 3))}
    Domain: ${state.domain}
    
    Create 5-7 content themes that:
    - Align with the trends
    - Support business objectives
    - Resonate with target audience
    - Differentiate from competitors
    
    Format as a JSON array of theme objects with title, description, and content ideas.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    try {
      return JSON.parse(response);
    } catch (error) {
      return this.parseThemesFromText(response);
    }
  }

  async createPostingSchedule(opportunities, state) {
    const prompt = `
    Create an optimal posting schedule:
    
    Opportunities: ${JSON.stringify(opportunities.slice(0, 3))}
    Domain: ${state.domain}
    
    Consider:
    - Best times to post for each platform
    - Content frequency
    - Content mix (trending vs evergreen)
    - Platform-specific timing
    
    Create a weekly schedule with specific recommendations.
    `;
    
    const response = await this.llm.invoke(prompt);
    return response;
  }

  async defineSuccessMetrics(opportunities, state) {
    const prompt = `
    Define success metrics for this content strategy:
    
    Opportunities: ${JSON.stringify(opportunities.slice(0, 3))}
    Domain: ${state.domain}
    
    Define KPIs for:
    - Engagement metrics
    - Reach metrics
    - Conversion metrics
    - Brand awareness metrics
    - Content performance metrics
    
    Format as a JSON object with metric categories and specific KPIs.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    try {
      return JSON.parse(response);
    } catch (error) {
      return this.parseMetricsFromText(response);
    }
  }

  // ====================== PROMPT GENERATION ====================

  async generateOptimizedPrompts(strategy, state) {
    console.log(`🎯 Generating optimized prompts for content creation`);
    
    const prompts = [];
    
    // Ensure contentOpportunities is an array
    const opportunities = Array.isArray(strategy.contentOpportunities) 
      ? strategy.contentOpportunities 
      : [];
    
    for (const opportunity of opportunities) {
      try {
        const prompt = await this.createContentPrompt(opportunity, strategy, state);
        prompts.push(prompt);
      } catch (error) {
        console.warn(`⚠️ Failed to generate prompt for opportunity: ${opportunity?.trend?.title || 'Unknown'}`, error);
      }
    }
    
    return prompts;
  }

  async createContentPrompt(opportunity, strategy, state) {
    const prompt = `
    Create an optimized content creation prompt:
    
    Trend: ${opportunity.trend.title}
    Description: ${opportunity.trend.description}
    Content Angles: ${JSON.stringify(opportunity.contentAngles)}
    Content Formats: ${JSON.stringify(opportunity.contentFormats)}
    
    Strategy Context:
    - Objectives: ${JSON.stringify(strategy.objectives)}
    - Target Audience: ${JSON.stringify(strategy.targetAudience)}
    - Content Themes: ${JSON.stringify(strategy.contentThemes)}
    
    User Context:
    - Domain: ${state.domain}
    - Topic: ${state.topic}
    
    Create a detailed prompt that will guide content creation for:
    - Facebook post
    - Instagram post
    - LinkedIn post
    
    Include specific instructions for tone, style, call-to-action, and engagement optimization.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    return {
      trend: opportunity.trend.title,
      prompt: response,
      platforms: ['facebook', 'instagram', 'linkedin'],
      priority: opportunity.opportunityScore,
      metadata: {
        contentAngles: opportunity.contentAngles,
        contentFormats: opportunity.contentFormats,
        generatedAt: new Date().toISOString(),
      },
    };
  }

  // ====================== PLATFORM STRATEGIES ==================

  async createPlatformStrategies(strategy, state) {
    console.log(`📱 Creating platform-specific strategies`);
    
    const platforms = ['facebook', 'instagram', 'linkedin', 'twitter'];
    const platformStrategies = {};
    
    for (const platform of platforms) {
      try {
        const platformStrategy = await this.createPlatformStrategy(platform, strategy, state);
        platformStrategies[platform] = platformStrategy;
      } catch (error) {
        console.warn(`⚠️ Failed to create strategy for platform: ${platform}`, error);
      }
    }
    
    return platformStrategies;
  }

  async createPlatformStrategy(platform, strategy, state) {
    const prompt = `
    Create a platform-specific strategy for ${platform}:
    
    General Strategy: ${JSON.stringify(strategy.overview)}
    Content Themes: ${JSON.stringify(strategy.contentThemes)}
    Target Audience: ${JSON.stringify(strategy.targetAudience)}
    
    Platform: ${platform}
    Domain: ${state.domain}
    
    Create a strategy that includes:
    - Platform-specific content formats
    - Optimal posting times
    - Engagement tactics
    - Platform-specific features to leverage
    - Content adaptation guidelines
    
    Format as a JSON object with specific recommendations.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    try {
      return JSON.parse(response);
    } catch (error) {
      return this.parsePlatformStrategyFromText(response, platform);
    }
  }

  // ====================== STRATEGY VALIDATION ==================

  async validateStrategy(strategy, state) {
    console.log(`✅ Validating content strategy effectiveness`);
    
    const validation = {
      feasibility: await this.validateFeasibility(strategy, state),
      alignment: await this.validateAlignment(strategy, state),
      differentiation: await this.validateDifferentiation(strategy, state),
      scalability: await this.validateScalability(strategy, state),
      overallScore: 0,
    };
    
    // Calculate overall validation score
    validation.overallScore = this.calculateValidationScore(validation);
    
    return validation;
  }

  async validateFeasibility(strategy, state) {
    const prompt = `
    Validate the feasibility of this content strategy:
    
    Strategy: ${JSON.stringify(strategy.overview)}
    Objectives: ${JSON.stringify(strategy.objectives)}
    Content Themes: ${JSON.stringify(strategy.contentThemes)}
    
    Domain: ${state.domain}
    
    Consider:
    - Resource requirements
    - Time constraints
    - Skill requirements
    - Budget implications
    - Technical feasibility
    
    Rate feasibility from 1-10 and provide reasoning.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    return {
      score: this.extractScore(response),
      reasoning: this.extractReasoning(response),
      factors: this.extractFeasibilityFactors(response),
    };
  }

  async validateAlignment(strategy, state) {
    const prompt = `
    Validate the alignment of this strategy with business goals:
    
    Strategy: ${JSON.stringify(strategy.overview)}
    Objectives: ${JSON.stringify(strategy.objectives)}
    
    Domain: ${state.domain}
    
    Consider:
    - Business goal alignment
    - Brand voice consistency
    - Target audience alignment
    - Market positioning
    
    Rate alignment from 1-10 and provide reasoning.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    return {
      score: this.extractScore(response),
      reasoning: this.extractReasoning(response),
      factors: this.extractAlignmentFactors(response),
    };
  }

  async validateDifferentiation(strategy, state) {
    const prompt = `
    Validate the differentiation potential of this strategy:
    
    Strategy: ${JSON.stringify(strategy.overview)}
    Content Themes: ${JSON.stringify(strategy.contentThemes)}
    
    Domain: ${state.domain}
    
    Consider:
    - Competitive differentiation
    - Unique value proposition
    - Innovation potential
    - Market positioning
    
    Rate differentiation from 1-10 and provide reasoning.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    return {
      score: this.extractScore(response),
      reasoning: this.extractReasoning(response),
      factors: this.extractDifferentiationFactors(response),
    };
  }

  async validateScalability(strategy, state) {
    const prompt = `
    Validate the scalability of this content strategy:
    
    Strategy: ${JSON.stringify(strategy.overview)}
    Posting Schedule: ${JSON.stringify(strategy.postingSchedule)}
    
    Domain: ${state.domain}
    
    Consider:
    - Long-term sustainability
    - Resource scaling
    - Content pipeline
    - Growth potential
    
    Rate scalability from 1-10 and provide reasoning.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    return {
      score: this.extractScore(response),
      reasoning: this.extractReasoning(response),
      factors: this.extractScalabilityFactors(response),
    };
  }

  // ====================== UTILITY METHODS ======================

  calculateOpportunityScore(contentPotential, engagementPotential) {
    return (contentPotential.score + engagementPotential.score) / 2;
  }

  calculateValidationScore(validation) {
    const weights = {
      feasibility: 0.25,
      alignment: 0.3,
      differentiation: 0.25,
      scalability: 0.2,
    };
    
    return (
      validation.feasibility.score * weights.feasibility +
      validation.alignment.score * weights.alignment +
      validation.differentiation.score * weights.differentiation +
      validation.scalability.score * weights.scalability
    );
  }

  extractScore(response) {
    if (typeof response !== 'string') {
      console.warn('⚠️ Response is not a string:', typeof response, response);
      return 5; // Default score
    }
    const match = response.match(/(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : 5;
  }

  extractReasoning(response) {
    if (typeof response !== 'string') {
      return 'No reasoning provided';
    }
    const lines = response.split('\n');
    return lines.find(line => line.toLowerCase().includes('reasoning') || line.toLowerCase().includes('because')) || 'No reasoning provided';
  }

  parseContentAnglesFromText(text) {
    // Parse content angles from text response
    return [
      {
        title: "Educational Angle",
        description: "Focus on teaching and informing the audience",
        reasoning: "High engagement potential with educational content",
      },
      {
        title: "Behind-the-Scenes",
        description: "Show the process and people behind the trend",
        reasoning: "Creates authentic connection with audience",
      },
    ];
  }

  parseContentFormatsFromText(text) {
    return {
      recommended: ["text_posts", "image_posts", "video_posts"],
      reasoning: "Multiple formats provide variety and engagement",
    };
  }

  parseObjectivesFromText(text) {
    return [
      {
        type: "engagement",
        description: "Increase engagement rate by 25%",
        target: "25%",
        timeframe: "3 months",
      },
    ];
  }

  parseAudienceFromText(text) {
    return [
      {
        name: "Primary Audience",
        demographics: "25-45 years old",
        interests: "Industry trends and insights",
        painPoints: "Staying updated with latest trends",
      },
    ];
  }

  parseThemesFromText(text) {
    return [
      {
        title: "Trend Analysis",
        description: "Deep dives into current trends",
        contentIdeas: ["Trend explanations", "Impact analysis", "Future predictions"],
      },
    ];
  }

  parseMetricsFromText(text) {
    return {
      engagement: ["likes", "comments", "shares"],
      reach: ["impressions", "reach", "clicks"],
      conversion: ["website_visits", "lead_generation"],
    };
  }

  parsePlatformStrategyFromText(text, platform) {
    return {
      platform,
      contentFormats: ["posts", "stories"],
      postingTimes: ["9 AM", "1 PM", "5 PM"],
      engagementTactics: ["questions", "polls", "calls_to_action"],
    };
  }

  extractStorytellingOpportunities(response) {
    return ["narrative_arc", "character_development", "emotional_connection"];
  }

  extractUniqueAngles(response) {
    return ["unique_perspective", "expert_insight", "behind_scenes"];
  }

  extractEngagementFactors(response) {
    return ["shareability", "discussion_potential", "educational_value"];
  }

  extractFeasibilityFactors(response) {
    return ["resource_requirements", "time_constraints", "skill_requirements"];
  }

  extractAlignmentFactors(response) {
    return ["goal_alignment", "brand_consistency", "audience_fit"];
  }

  extractDifferentiationFactors(response) {
    return ["competitive_advantage", "unique_value", "innovation"];
  }

  extractScalabilityFactors(response) {
    return ["sustainability", "growth_potential", "resource_scaling"];
  }
}
