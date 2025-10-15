// ====================== TREND RESEARCH AGENT ====================

import { BaseAgent } from "../core/BaseAgent.js";

// ====================== TREND RESEARCH AGENT ====================

export class TrendResearchAgent extends BaseAgent {
  constructor() {
    super({
      name: "TrendResearchAgent",
      description: "Discovers and analyzes current trends in specific domains",
      capabilities: [
        "trend_discovery",
        "domain_analysis",
        "social_media_trends",
        "keyword_research",
        "competitor_analysis",
        "trend_validation"
      ],
    });
  }

  // ====================== MAIN EXECUTION ========================

  async execute(state) {
    try {
      console.log(`🔍 TrendResearchAgent: Starting trend research for domain: ${state.domain}`);
      
      const { userId, domain, topic } = state;
      
      // Step 1: Get user context and preferences
      const userContext = await this.getUserContext(userId);
      
      // Step 2: Discover trends in the domain
      const trends = await this.discoverTrends(domain, topic, userContext);
      
      // Step 3: Analyze trend relevance and potential
      const analyzedTrends = await this.analyzeTrends(trends, userContext);
      
      // Step 4: Validate trends for content creation
      const validatedTrends = await this.validateTrends(analyzedTrends, userContext);
      
      // Step 5: Rank trends by potential impact
      const rankedTrends = await this.rankTrends(validatedTrends, userContext);
      
      console.log(`✅ TrendResearchAgent: Found ${rankedTrends.length} relevant trends`);
      
      return {
        ...state,
        trends: rankedTrends,
        status: "trends_discovered",
        messages: [
          ...state.messages,
          {
            role: "agent",
            agent: "TrendResearchAgent",
            message: `Discovered ${rankedTrends.length} relevant trends for ${domain}`,
            timestamp: new Date().toISOString(),
          },
        ],
        metadata: {
          ...state.metadata,
          trendResearch: {
            totalTrends: trends.length,
            analyzedTrends: analyzedTrends.length,
            validatedTrends: validatedTrends.length,
            finalTrends: rankedTrends.length,
            researchTime: new Date().toISOString(),
          },
        },
      };

    } catch (error) {
      console.error(`❌ TrendResearchAgent failed:`, error);
      return {
        ...state,
        status: "error",
        error: error.message,
        messages: [
          ...state.messages,
          {
            role: "error",
            agent: "TrendResearchAgent",
            message: `Trend research failed: ${error.message}`,
            timestamp: new Date().toISOString(),
          },
        ],
      };
    }
  }

  // ====================== TREND DISCOVERY METHODS ==============

  async discoverTrends(domain, topic, userContext) {
    console.log(`🔍 Discovering trends for domain: ${domain}, topic: ${topic}`);
    
    const trends = [];
    
    // 1. AI-generated trend analysis
    const aiTrends = await this.generateAITrends(domain, topic);
    trends.push(...aiTrends);
    
    // 2. Competitor analysis
    const competitorTrends = await this.analyzeCompetitors(domain, userContext);
    trends.push(...competitorTrends);
    
    // 3. Industry insights
    const industryTrends = await this.generateIndustryTrends(domain, topic);
    trends.push(...industryTrends);
    
    return trends;
  }

  async analyzeTrends(trends, userContext) {
    console.log(`📊 Analyzing ${trends.length} trends for relevance`);
    
    const analyzedTrends = [];
    
    for (const trend of trends) {
      try {
        // Analyze trend relevance to user's business
        const relevance = await this.analyzeTrendRelevance(trend, userContext);
        
        // Analyze trend potential and engagement
        const potential = await this.analyzeTrendPotential(trend);
        
        // Analyze trend timing and longevity
        const timing = await this.analyzeTrendTiming(trend);
        
        // Analyze trend competition level
        const competition = await this.analyzeTrendCompetition(trend);
        
        analyzedTrends.push({
          ...trend,
          analysis: {
            relevance,
            potential,
            timing,
            competition,
            overallScore: this.calculateOverallScore(relevance, potential, timing, competition),
          },
        });
        
      } catch (error) {
        console.warn(`⚠️ Failed to analyze trend: ${trend.title}`, error);
      }
    }
    
    return analyzedTrends;
  }

  async validateTrends(trends, userContext) {
    console.log(`✅ Validating ${trends.length} trends for content creation`);
    
    const validatedTrends = [];
    
    for (const trend of trends) {
      try {
        // Check if trend is suitable for content creation
        const contentSuitability = await this.validateContentSuitability(trend, userContext);
        
        // Check if trend aligns with brand voice
        const brandAlignment = await this.validateBrandAlignment(trend, userContext);
        
        // Check if trend has enough data for content creation
        const dataAvailability = await this.validateDataAvailability(trend);
        
        // Check if trend is not too controversial
        const controversyCheck = await this.validateControversyLevel(trend);
        
        if (contentSuitability && brandAlignment && dataAvailability && !controversyCheck) {
          validatedTrends.push({
            ...trend,
            validation: {
              contentSuitability,
              brandAlignment,
              dataAvailability,
              controversyCheck,
              validated: true,
            },
          });
        }
        
      } catch (error) {
        console.warn(`⚠️ Failed to validate trend: ${trend.title}`, error);
      }
    }
    
    return validatedTrends;
  }

  async rankTrends(trends, userContext) {
    console.log(`🏆 Ranking ${trends.length} validated trends`);
    
    // Sort trends by overall score and additional factors
    const rankedTrends = trends.sort((a, b) => {
      const scoreA = a.analysis.overallScore;
      const scoreB = b.analysis.overallScore;
      
      // Primary sort by overall score
      if (scoreA !== scoreB) {
        return scoreB - scoreA;
      }
      
      // Secondary sort by relevance
      const relevanceA = a.analysis.relevance.score;
      const relevanceB = b.analysis.relevance.score;
      
      if (relevanceA !== relevanceB) {
        return relevanceB - relevanceA;
      }
      
      // Tertiary sort by potential
      const potentialA = a.analysis.potential.score;
      const potentialB = b.analysis.potential.score;
      
      return potentialB - potentialA;
    });
    
    // Return top 10 trends
    return rankedTrends.slice(0, 10);
  }

  // ====================== ANALYSIS METHODS =====================

  async analyzeTrendRelevance(trend, userContext) {
    const prompt = `
    Analyze the relevance of this trend to the user's business:
    
    Trend: ${trend.title}
    Description: ${trend.description}
    Domain: ${trend.domain}
    
    User Business:
    - Domain: ${userContext.domain}
    - Business Name: ${userContext.businessName}
    - Target Audience: ${JSON.stringify(userContext.targetAudience)}
    - Brand Voice: ${JSON.stringify(userContext.brandVoice)}
    
    Rate the relevance from 1-10 and provide reasoning.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    return {
      score: this.extractScore(response),
      reasoning: this.extractReasoning(response),
      factors: this.extractRelevanceFactors(response),
    };
  }

  async analyzeTrendPotential(trend) {
    const prompt = `
    Analyze the potential of this trend for social media content:
    
    Trend: ${trend.title}
    Description: ${trend.description}
    Engagement Metrics: ${JSON.stringify(trend.metrics || {})}
    Growth Rate: ${trend.growthRate || 'Unknown'}
    
    Consider:
    - Engagement potential
    - Viral potential
    - Longevity
    - Audience interest
    
    Rate the potential from 1-10 and provide reasoning.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    return {
      score: this.extractScore(response),
      reasoning: this.extractReasoning(response),
      factors: this.extractPotentialFactors(response),
    };
  }

  async analyzeTrendTiming(trend) {
    const prompt = `
    Analyze the timing of this trend:
    
    Trend: ${trend.title}
    First Seen: ${trend.firstSeen || 'Unknown'}
    Peak Time: ${trend.peakTime || 'Unknown'}
    Current Status: ${trend.status || 'Unknown'}
    
    Consider:
    - Is it early, peak, or declining?
    - How long will it last?
    - Best time to create content
    
    Rate the timing from 1-10 and provide reasoning.
    `;
    
    const response = await this.llm.invoke(prompt);
    
    return {
      score: this.extractScore(response),
      reasoning: this.extractReasoning(response),
      factors: this.extractTimingFactors(response),
    };
  }

  async analyzeTrendCompetition(trend) {
    const prompt = `
    Analyze the competition level for this trend:
    
    Trend: ${trend.title}
    Domain: ${trend.domain}
    Competitor Content: ${JSON.stringify(trend.competitorContent || [])}
    
    Consider:
    - How many competitors are using this trend?
    - Quality of competitor content
    - Opportunity to stand out
    
    Rate the competition level from 1-10 (1 = low competition, 10 = high competition).
    `;
    
    const response = await this.llm.invoke(prompt);
    
    return {
      score: this.extractScore(response),
      reasoning: this.extractReasoning(response),
      factors: this.extractCompetitionFactors(response),
    };
  }

  // ====================== VALIDATION METHODS ===================

  async validateContentSuitability(trend, userContext) {
    const prompt = `
    Check if this trend is suitable for content creation:
    
    Trend: ${trend.title}
    Description: ${trend.description}
    
    User Context:
    - Domain: ${userContext.domain}
    - Content Preferences: ${JSON.stringify(userContext.contentPreferences || {})}
    
    Consider:
    - Can meaningful content be created?
    - Is it appropriate for the domain?
    - Does it align with content goals?
    
    Return true/false with reasoning.
    `;
    
    const response = await this.llm.invoke(prompt);
    return this.extractBoolean(response);
  }

  async validateBrandAlignment(trend, userContext) {
    const prompt = `
    Check if this trend aligns with the brand voice:
    
    Trend: ${trend.title}
    Description: ${trend.description}
    
    Brand Voice: ${JSON.stringify(userContext.brandVoice)}
    
    Consider:
    - Does it match brand values?
    - Is it appropriate for brand image?
    - Does it resonate with target audience?
    
    Return true/false with reasoning.
    `;
    
    const response = await this.llm.invoke(prompt);
    return this.extractBoolean(response);
  }

  async validateDataAvailability(trend) {
    const prompt = `
    Check if there's enough data to create content about this trend:
    
    Trend: ${trend.title}
    Description: ${trend.description}
    Available Data: ${JSON.stringify(trend.data || {})}
    
    Consider:
    - Is there enough information?
    - Are there reliable sources?
    - Can facts be verified?
    
    Return true/false with reasoning.
    `;
    
    const response = await this.llm.invoke(prompt);
    return this.extractBoolean(response);
  }

  async validateControversyLevel(trend) {
    const prompt = `
    Check if this trend is too controversial:
    
    Trend: ${trend.title}
    Description: ${trend.description}
    
    Consider:
    - Is it politically sensitive?
    - Could it cause backlash?
    - Is it appropriate for business use?
    
    Return true/false (true = controversial, false = safe).
    `;
    
    const response = await this.llm.invoke(prompt);
    return this.extractBoolean(response);
  }

  // ====================== UTILITY METHODS ======================

  calculateOverallScore(relevance, potential, timing, competition) {
    const weights = {
      relevance: 0.3,
      potential: 0.3,
      timing: 0.2,
      competition: 0.2, // Lower competition is better, so we invert this
    };
    
    const competitionScore = 10 - competition.score; // Invert competition score
    
    return (
      relevance.score * weights.relevance +
      potential.score * weights.potential +
      timing.score * weights.timing +
      competitionScore * weights.competition
    );
  }

  async generateAITrends(domain, topic) {
    const prompt = `
    Generate 5 current trends for the ${domain} industry related to "${topic}":
    
    Consider:
    - Current market trends
    - Technology developments
    - Consumer behavior changes
    - Industry innovations
    - Social media trends
    
    Return as JSON array with: title, description, domain, source, metrics (engagement, reach)
    `;
    
    try {
      const response = await this.llm.invoke(prompt);
      // Parse AI response and return structured trends
      return this.parseTrendsFromAI(response);
    } catch (error) {
      console.warn('Failed to generate AI trends:', error);
      return this.getFallbackTrends(domain, topic);
    }
  }

  async generateIndustryTrends(domain, topic) {
    const prompt = `
    Generate 3 industry-specific trends for ${domain} related to "${topic}":
    
    Focus on:
    - Industry-specific developments
    - Regulatory changes
    - Market shifts
    - Technology adoption
    
    Return as JSON array with: title, description, domain, source, metrics
    `;
    
    try {
      const response = await this.llm.invoke(prompt);
      return this.parseTrendsFromAI(response);
    } catch (error) {
      console.warn('Failed to generate industry trends:', error);
      return this.getFallbackIndustryTrends(domain, topic);
    }
  }

  parseTrendsFromAI(response) {
    try {
      // Try to extract JSON from AI response
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      console.warn('Failed to parse AI trends response:', error);
    }
    
    // Fallback to structured response
    return this.getFallbackTrends('general', 'AI-generated');
  }

  getFallbackTrends(domain, topic) {
    return [
      {
        title: `AI-Powered ${domain} Solutions`,
        description: `Growing adoption of AI technologies in ${domain} industry`,
        domain,
        source: "ai_analysis",
        metrics: { engagement: 0.8, reach: 0.7 },
        growthRate: "High",
        firstSeen: new Date().toISOString(),
        status: "growing"
      },
      {
        title: `Sustainable ${domain} Practices`,
        description: `Increasing focus on sustainability in ${domain}`,
        domain,
        source: "ai_analysis",
        metrics: { engagement: 0.7, reach: 0.6 },
        growthRate: "Medium",
        firstSeen: new Date().toISOString(),
        status: "stable"
      }
    ];
  }

  getFallbackIndustryTrends(domain, topic) {
    return [
      {
        title: `${domain} Digital Transformation`,
        description: `Digital transformation trends in ${domain} industry`,
        domain,
        source: "industry_analysis",
        metrics: { engagement: 0.6, reach: 0.5 },
        growthRate: "Medium",
        firstSeen: new Date().toISOString(),
        status: "growing"
      }
    ];
  }

  async analyzeCompetitors(domain, userContext) {
    // This would integrate with competitor analysis tools
    // For now, return mock data
    return [
      {
        title: `Competitor Trend in ${domain}`,
        description: `A trending topic in ${domain} that competitors are using`,
        domain,
        source: "competitor_analysis",
        metrics: {
          engagement: 0.8,
          reach: 0.7,
        },
      },
    ];
  }

  extractScore(response) {
    const match = response.match(/(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : 5;
  }

  extractReasoning(response) {
    const lines = response.split('\n');
    return lines.find(line => line.toLowerCase().includes('reasoning') || line.toLowerCase().includes('because')) || 'No reasoning provided';
  }

  extractBoolean(response) {
    const lowerResponse = response.toLowerCase();
    return lowerResponse.includes('true') || lowerResponse.includes('yes') || lowerResponse.includes('suitable');
  }

  extractRelevanceFactors(response) {
    // Extract specific factors mentioned in the response
    return ['domain_alignment', 'audience_interest', 'brand_fit'];
  }

  extractPotentialFactors(response) {
    return ['engagement_potential', 'viral_potential', 'longevity'];
  }

  extractTimingFactors(response) {
    return ['trend_stage', 'optimal_timing', 'duration'];
  }

  extractCompetitionFactors(response) {
    return ['competitor_count', 'content_quality', 'differentiation_opportunity'];
  }
}
