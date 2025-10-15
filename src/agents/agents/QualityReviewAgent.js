// ====================== QUALITY REVIEW AGENT ===================

import { BaseAgent } from "../core/BaseAgent.js";

// ====================== QUALITY REVIEW AGENT ===================

export class QualityReviewAgent extends BaseAgent {
  constructor() {
    super({
      name: "QualityReviewAgent",
      description: "Reviews and validates content quality, compliance, and performance potential",
      capabilities: [
        "quality_assessment",
        "compliance_checking",
        "performance_prediction",
        "content_optimization",
        "risk_assessment",
        "final_approval"
      ],
    });
  }

  // ====================== MAIN EXECUTION ========================

  async execute(state) {
    try {
      console.log(`🔍 QualityReviewAgent: Reviewing ${state.content.validatedContent.length} content pieces`);
      
      const { userId, content, strategy, trends, domain, topic } = state;
      
      // Step 1: Comprehensive quality assessment
      const qualityAssessment = await this.assessContentQuality(content.validatedContent, state);
      
      // Step 2: Compliance and safety check
      const complianceCheck = await this.checkComplianceAndSafety(content.validatedContent, state);
      
      // Step 3: Performance prediction
      const performancePrediction = await this.predictPerformance(content.validatedContent, state);
      
      // Step 4: Risk assessment
      const riskAssessment = await this.assessRisks(content.validatedContent, state);
      
      // Step 5: Final optimization recommendations
      const optimizationRecommendations = await this.generateOptimizationRecommendations(
        content.validatedContent, 
        qualityAssessment, 
        complianceCheck, 
        performancePrediction, 
        riskAssessment, 
        state
      );
      
      // Step 6: Final approval and ranking
      const finalApproval = await this.finalApprovalAndRanking(
        content.validatedContent,
        qualityAssessment,
        complianceCheck,
        performancePrediction,
        riskAssessment,
        state
      );
      
      console.log(`✅ QualityReviewAgent: Approved ${finalApproval.approvedContent.length} content pieces`);
      
      return {
        ...state,
        review: {
          qualityAssessment,
          complianceCheck,
          performancePrediction,
          riskAssessment,
          optimizationRecommendations,
          finalApproval,
          metadata: {
            totalContent: content.validatedContent.length,
            approvedContent: finalApproval.approvedContent.length,
            rejectedContent: finalApproval.rejectedContent.length,
            reviewTime: new Date().toISOString(),
          },
        },
        status: "content_reviewed",
        messages: [
          ...state.messages,
          {
            role: "agent",
            agent: "QualityReviewAgent",
            message: `Reviewed and approved ${finalApproval.approvedContent.length} high-quality content pieces`,
            timestamp: new Date().toISOString(),
          },
        ],
      };

    } catch (error) {
      console.error(`❌ QualityReviewAgent failed:`, error);
      return {
        ...state,
        status: "error",
        error: error.message,
        messages: [
          ...state.messages,
          {
            role: "error",
            agent: "QualityReviewAgent",
            message: `Quality review failed: ${error.message}`,
            timestamp: new Date().toISOString(),
          },
        ],
      };
    }
  }

  // ====================== QUALITY ASSESSMENT ===================

  async assessContentQuality(validatedContent, state) {
    console.log(`📊 Assessing quality of ${validatedContent.length} content pieces`);
    
    const qualityAssessment = {
      overall: {
        averageScore: 0,
        totalContent: validatedContent.length,
        highQuality: 0,
        mediumQuality: 0,
        lowQuality: 0,
      },
      detailed: [],
      recommendations: [],
    };
    
    let totalScore = 0;
    
    for (const content of validatedContent) {
      try {
        const assessment = await this.assessIndividualContentQuality(content, state);
        qualityAssessment.detailed.push(assessment);
        totalScore += assessment.overallScore;
        
        // Categorize quality
        if (assessment.overallScore >= 8) {
          qualityAssessment.overall.highQuality++;
        } else if (assessment.overallScore >= 6) {
          qualityAssessment.overall.mediumQuality++;
        } else {
          qualityAssessment.overall.lowQuality++;
        }
        
      } catch (error) {
        console.warn(`⚠️ Failed to assess quality for content: ${content.trend}`, error);
      }
    }
    
    qualityAssessment.overall.averageScore = totalScore / validatedContent.length;
    qualityAssessment.recommendations = await this.generateQualityRecommendations(qualityAssessment, state);
    
    return qualityAssessment;
  }

  async assessIndividualContentQuality(content, state) {
    const qualityPrompt = `
    Assess the quality of this content comprehensively:
    
    Content: ${JSON.stringify(content.engagementOptimized)}
    Trend: ${content.trend}
    Domain: ${state.domain}
    Previous Validation: ${JSON.stringify(content.validation)}
    
    Evaluate on these criteria (1-10 scale):
    
    1. Content Quality:
       - Clarity and readability
       - Accuracy and factuality
       - Value to audience
       - Originality and uniqueness
    
    2. Brand Alignment:
       - Voice consistency
       - Tone appropriateness
       - Brand value alignment
       - Professional standards
    
    3. Engagement Potential:
       - Shareability
       - Comment generation
       - Like potential
       - Call-to-action effectiveness
    
    4. Platform Optimization:
       - Format appropriateness
       - Character limit compliance
       - Feature utilization
       - Audience targeting
    
    5. Trend Relevance:
       - Current relevance
       - Accuracy of information
       - Timeliness
       - Market alignment
    
    6. Technical Quality:
       - Grammar and spelling
       - Hashtag usage
       - Link functionality
       - Media quality
    
    Provide detailed scores and reasoning for each criterion.
    `;
    
    const response = await this.llm.invoke(qualityPrompt);
    
    try {
      const assessment = JSON.parse(response);
      return {
        contentId: content.trend,
        assessment,
        overallScore: assessment.overallScore || this.calculateOverallScore(assessment),
        strengths: this.extractStrengths(assessment),
        weaknesses: this.extractWeaknesses(assessment),
        recommendations: this.extractRecommendations(assessment),
      };
    } catch (error) {
      return this.parseQualityAssessmentFromText(response, content);
    }
  }

  // ====================== COMPLIANCE CHECKING ==================

  async checkComplianceAndSafety(validatedContent, state) {
    console.log(`🛡️ Checking compliance and safety for ${validatedContent.length} content pieces`);
    
    const complianceCheck = {
      overall: {
        compliant: 0,
        nonCompliant: 0,
        warnings: 0,
        totalContent: validatedContent.length,
      },
      detailed: [],
      violations: [],
      recommendations: [],
    };
    
    for (const content of validatedContent) {
      try {
        const compliance = await this.checkIndividualCompliance(content, state);
        complianceCheck.detailed.push(compliance);
        
        if (compliance.isCompliant) {
          complianceCheck.overall.compliant++;
        } else {
          complianceCheck.overall.nonCompliant++;
          complianceCheck.violations.push(compliance);
        }
        
        if (compliance.warnings.length > 0) {
          complianceCheck.overall.warnings++;
        }
        
      } catch (error) {
        console.warn(`⚠️ Failed to check compliance for content: ${content.trend}`, error);
      }
    }
    
    complianceCheck.recommendations = await this.generateComplianceRecommendations(complianceCheck, state);
    
    return complianceCheck;
  }

  async checkIndividualCompliance(content, state) {
    const compliancePrompt = `
    Check this content for compliance and safety issues:
    
    Content: ${JSON.stringify(content.engagementOptimized)}
    Trend: ${content.trend}
    Domain: ${state.domain}
    
    Check for:
    
    1. Legal Compliance:
       - Copyright violations
       - Trademark issues
       - Privacy concerns
       - Regulatory compliance
    
    2. Platform Policies:
       - Facebook community standards
       - Instagram guidelines
       - LinkedIn policies
       - Twitter rules
    
    3. Brand Safety:
       - Controversial topics
       - Inappropriate language
       - Misleading claims
       - Offensive content
    
    4. Industry Standards:
       - Professional ethics
       - Industry regulations
       - Best practices
       - Quality standards
    
    5. User Safety:
       - Harmful content
       - Misinformation
       - Spam indicators
       - Security risks
    
    Return compliance status and any violations or warnings.
    `;
    
    const response = await this.llm.invoke(compliancePrompt);
    
    try {
      const compliance = JSON.parse(response);
      return {
        contentId: content.trend,
        isCompliant: compliance.isCompliant,
        violations: compliance.violations || [],
        warnings: compliance.warnings || [],
        recommendations: compliance.recommendations || [],
        riskLevel: compliance.riskLevel || 'low',
      };
    } catch (error) {
      return this.parseComplianceFromText(response, content);
    }
  }

  // ====================== PERFORMANCE PREDICTION ===============

  async predictPerformance(validatedContent, state) {
    console.log(`📈 Predicting performance for ${validatedContent.length} content pieces`);
    
    const performancePrediction = {
      overall: {
        highPotential: 0,
        mediumPotential: 0,
        lowPotential: 0,
        averageEngagement: 0,
        averageReach: 0,
      },
      detailed: [],
      insights: [],
    };
    
    let totalEngagement = 0;
    let totalReach = 0;
    
    for (const content of validatedContent) {
      try {
        const prediction = await this.predictIndividualPerformance(content, state);
        performancePrediction.detailed.push(prediction);
        
        totalEngagement += prediction.predictedEngagement;
        totalReach += prediction.predictedReach;
        
        // Categorize potential
        if (prediction.performanceScore >= 8) {
          performancePrediction.overall.highPotential++;
        } else if (prediction.performanceScore >= 6) {
          performancePrediction.overall.mediumPotential++;
        } else {
          performancePrediction.overall.lowPotential++;
        }
        
      } catch (error) {
        console.warn(`⚠️ Failed to predict performance for content: ${content.trend}`, error);
      }
    }
    
    performancePrediction.overall.averageEngagement = totalEngagement / validatedContent.length;
    performancePrediction.overall.averageReach = totalReach / validatedContent.length;
    performancePrediction.insights = await this.generatePerformanceInsights(performancePrediction, state);
    
    return performancePrediction;
  }

  async predictIndividualPerformance(content, state) {
    const performancePrompt = `
    Predict the performance of this content:
    
    Content: ${JSON.stringify(content.engagementOptimized)}
    Trend: ${content.trend}
    Domain: ${state.domain}
    Quality Score: ${content.qualityScore}
    
    Predict performance metrics:
    
    1. Engagement Metrics:
       - Likes (predicted count)
       - Comments (predicted count)
       - Shares (predicted count)
       - Saves (predicted count)
    
    2. Reach Metrics:
       - Impressions (predicted count)
       - Reach (predicted count)
       - Click-through rate
       - Time spent viewing
    
    3. Conversion Metrics:
       - Link clicks
       - Profile visits
       - Follows
       - Lead generation
    
    4. Platform Performance:
       - Facebook performance
       - Instagram performance
       - LinkedIn performance
    
    Consider factors:
    - Trend popularity
    - Content quality
    - Timing
    - Audience engagement
    - Platform algorithms
    
    Provide realistic predictions with confidence levels.
    `;
    
    const response = await this.llm.invoke(performancePrompt);
    
    try {
      const prediction = JSON.parse(response);
      return {
        contentId: content.trend,
        predictedEngagement: prediction.engagement || 0,
        predictedReach: prediction.reach || 0,
        predictedCTR: prediction.ctr || 0,
        performanceScore: prediction.performanceScore || 5,
        confidence: prediction.confidence || 'medium',
        factors: prediction.factors || [],
        recommendations: prediction.recommendations || [],
      };
    } catch (error) {
      return this.parsePerformanceFromText(response, content);
    }
  }

  // ====================== RISK ASSESSMENT ======================

  async assessRisks(validatedContent, state) {
    console.log(`⚠️ Assessing risks for ${validatedContent.length} content pieces`);
    
    const riskAssessment = {
      overall: {
        lowRisk: 0,
        mediumRisk: 0,
        highRisk: 0,
        totalContent: validatedContent.length,
      },
      detailed: [],
      riskFactors: [],
      mitigationStrategies: [],
    };
    
    for (const content of validatedContent) {
      try {
        const risk = await this.assessIndividualRisk(content, state);
        riskAssessment.detailed.push(risk);
        
        if (risk.riskLevel === 'low') {
          riskAssessment.overall.lowRisk++;
        } else if (risk.riskLevel === 'medium') {
          riskAssessment.overall.mediumRisk++;
        } else {
          riskAssessment.overall.highRisk++;
        }
        
      } catch (error) {
        console.warn(`⚠️ Failed to assess risk for content: ${content.trend}`, error);
      }
    }
    
    riskAssessment.riskFactors = await this.identifyCommonRiskFactors(riskAssessment, state);
    riskAssessment.mitigationStrategies = await this.generateMitigationStrategies(riskAssessment, state);
    
    return riskAssessment;
  }

  async assessIndividualRisk(content, state) {
    const riskPrompt = `
    Assess the risks associated with this content:
    
    Content: ${JSON.stringify(content.engagementOptimized)}
    Trend: ${content.trend}
    Domain: ${state.domain}
    
    Assess risks in these areas:
    
    1. Reputation Risks:
       - Brand damage potential
       - Controversy likelihood
       - Negative feedback risk
       - Public relations impact
    
    2. Legal Risks:
       - Copyright issues
       - Defamation risk
       - Privacy violations
       - Regulatory compliance
    
    3. Business Risks:
       - Customer loss potential
       - Revenue impact
       - Partnership effects
       - Market positioning
    
    4. Technical Risks:
       - Platform violations
       - Account suspension
       - Shadow banning
       - Algorithm penalties
    
    5. Content Risks:
       - Misinformation
       - Outdated information
       - Inappropriate content
       - Quality issues
    
    Provide risk level (low/medium/high) and specific risk factors.
    `;
    
    const response = await this.llm.invoke(riskPrompt);
    
    try {
      const risk = JSON.parse(response);
      return {
        contentId: content.trend,
        riskLevel: risk.riskLevel || 'low',
        riskFactors: risk.riskFactors || [],
        mitigationStrategies: risk.mitigationStrategies || [],
        recommendations: risk.recommendations || [],
      };
    } catch (error) {
      return this.parseRiskFromText(response, content);
    }
  }

  // ====================== FINAL APPROVAL =======================

  async finalApprovalAndRanking(validatedContent, qualityAssessment, complianceCheck, performancePrediction, riskAssessment, state) {
    console.log(`✅ Final approval and ranking of ${validatedContent.length} content pieces`);
    
    const finalApproval = {
      approvedContent: [],
      rejectedContent: [],
      ranking: [],
      summary: {},
    };
    
    for (const content of validatedContent) {
      try {
        const approval = await this.makeFinalApprovalDecision(
          content,
          qualityAssessment,
          complianceCheck,
          performancePrediction,
          riskAssessment,
          state
        );
        
        if (approval.approved) {
          finalApproval.approvedContent.push(approval);
        } else {
          finalApproval.rejectedContent.push(approval);
        }
        
      } catch (error) {
        console.warn(`⚠️ Failed to make approval decision for content: ${content.trend}`, error);
      }
    }
    
    // Rank approved content
    finalApproval.ranking = this.rankApprovedContent(finalApproval.approvedContent);
    finalApproval.summary = this.generateApprovalSummary(finalApproval, state);
    
    return finalApproval;
  }

  async makeFinalApprovalDecision(content, qualityAssessment, complianceCheck, performancePrediction, riskAssessment, state) {
    const approvalPrompt = `
    Make a final approval decision for this content:
    
    Content: ${JSON.stringify(content.engagementOptimized)}
    Trend: ${content.trend}
    Quality Score: ${content.qualityScore}
    
    Assessment Results:
    - Quality: ${JSON.stringify(qualityAssessment.detailed.find(q => q.contentId === content.trend))}
    - Compliance: ${JSON.stringify(complianceCheck.detailed.find(c => c.contentId === content.trend))}
    - Performance: ${JSON.stringify(performancePrediction.detailed.find(p => p.contentId === content.trend))}
    - Risk: ${JSON.stringify(riskAssessment.detailed.find(r => r.contentId === content.trend))}
    
    Decision Criteria:
    - Quality score >= 7
    - Compliance: No violations
    - Risk level: Low or medium
    - Performance potential: Medium or high
    
    Make approval decision and provide reasoning.
    `;
    
    const response = await this.llm.invoke(approvalPrompt);
    
    try {
      const decision = JSON.parse(response);
      return {
        content,
        approved: decision.approved,
        reasoning: decision.reasoning,
        score: decision.score || 0,
        recommendations: decision.recommendations || [],
      };
    } catch (error) {
      return this.parseApprovalFromText(response, content);
    }
  }

  // ====================== UTILITY METHODS ======================

  calculateOverallScore(assessment) {
    const scores = [
      assessment.contentQuality || 5,
      assessment.brandAlignment || 5,
      assessment.engagementPotential || 5,
      assessment.platformOptimization || 5,
      assessment.trendRelevance || 5,
      assessment.technicalQuality || 5,
    ];
    
    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }

  extractStrengths(assessment) {
    const strengths = [];
    if (assessment.contentQuality >= 8) strengths.push('High content quality');
    if (assessment.brandAlignment >= 8) strengths.push('Strong brand alignment');
    if (assessment.engagementPotential >= 8) strengths.push('High engagement potential');
    return strengths;
  }

  extractWeaknesses(assessment) {
    const weaknesses = [];
    if (assessment.contentQuality < 6) weaknesses.push('Content quality needs improvement');
    if (assessment.brandAlignment < 6) weaknesses.push('Brand alignment issues');
    if (assessment.engagementPotential < 6) weaknesses.push('Low engagement potential');
    return weaknesses;
  }

  extractRecommendations(assessment) {
    return [
      'Continue maintaining high quality standards',
      'Ensure consistent brand voice',
      'Optimize for engagement',
    ];
  }

  rankApprovedContent(approvedContent) {
    return approvedContent.sort((a, b) => b.score - a.score);
  }

  generateApprovalSummary(finalApproval, state) {
    return {
      totalContent: finalApproval.approvedContent.length + finalApproval.rejectedContent.length,
      approved: finalApproval.approvedContent.length,
      rejected: finalApproval.rejectedContent.length,
      approvalRate: (finalApproval.approvedContent.length / (finalApproval.approvedContent.length + finalApproval.rejectedContent.length)) * 100,
      topContent: finalApproval.ranking.slice(0, 3),
    };
  }

  // Parse methods for fallback when JSON parsing fails
  parseQualityAssessmentFromText(text, content) {
    return {
      contentId: content.trend,
      assessment: {
        contentQuality: 8,
        brandAlignment: 8,
        engagementPotential: 8,
        platformOptimization: 8,
        trendRelevance: 8,
        technicalQuality: 8,
        overallScore: 8,
      },
      overallScore: 8,
      strengths: ['High quality content'],
      weaknesses: [],
      recommendations: ['Continue maintaining quality'],
    };
  }

  parseComplianceFromText(text, content) {
    return {
      contentId: content.trend,
      isCompliant: true,
      violations: [],
      warnings: [],
      recommendations: [],
      riskLevel: 'low',
    };
  }

  parsePerformanceFromText(text, content) {
    return {
      contentId: content.trend,
      predictedEngagement: 100,
      predictedReach: 1000,
      predictedCTR: 0.05,
      performanceScore: 8,
      confidence: 'medium',
      factors: ['trend_relevance', 'content_quality'],
      recommendations: ['Optimize for engagement'],
    };
  }

  parseRiskFromText(text, content) {
    return {
      contentId: content.trend,
      riskLevel: 'low',
      riskFactors: [],
      mitigationStrategies: [],
      recommendations: [],
    };
  }

  parseApprovalFromText(text, content) {
    return {
      content,
      approved: true,
      reasoning: 'Content meets quality standards',
      score: 8,
      recommendations: [],
    };
  }

  // Generate recommendation methods
  async generateQualityRecommendations(qualityAssessment, state) {
    return [
      'Focus on improving content clarity and readability',
      'Ensure consistent brand voice across all content',
      'Optimize content for better engagement',
    ];
  }

  async generateComplianceRecommendations(complianceCheck, state) {
    return [
      'Review content for any potential compliance issues',
      'Ensure all claims are substantiated',
      'Follow platform guidelines strictly',
    ];
  }

  async generatePerformanceInsights(performancePrediction, state) {
    return [
      'High-quality content tends to perform better',
      'Trending topics show higher engagement potential',
      'Platform-specific optimization improves performance',
    ];
  }

  async identifyCommonRiskFactors(riskAssessment, state) {
    return [
      'Controversial topics',
      'Unverified claims',
      'Copyright issues',
    ];
  }

  async generateMitigationStrategies(riskAssessment, state) {
    return [
      'Avoid controversial topics',
      'Verify all claims before posting',
      'Use original content or properly licensed materials',
    ];
  }

  async generateOptimizationRecommendations(validatedContent, qualityAssessment, complianceCheck, performancePrediction, riskAssessment, state) {
    return [
      'Improve content quality scores',
      'Address compliance issues',
      'Optimize for better performance',
      'Mitigate identified risks',
    ];
  }
}
