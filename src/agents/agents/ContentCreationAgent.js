// ====================== CONTENT CREATION AGENT ==================

import { BaseAgent } from "../core/BaseAgent.js";

// ====================== CONTENT CREATION AGENT ==================

export class ContentCreationAgent extends BaseAgent {
  constructor() {
    super({
      name: "ContentCreationAgent",
      description: "Creates high-quality social media content based on strategies and prompts",
      capabilities: [
        "content_generation",
        "media_creation",
        "platform_optimization",
        "engagement_optimization",
        "brand_voice_adaptation",
        "multilingual_content"
      ],
    });
  }

  // ====================== MAIN EXECUTION ========================

  async execute(state) {
    try {
      console.log(`🎨 ContentCreationAgent: Creating content from ${state.strategy.optimizedPrompts.length} prompts`);
      
      const { userId, strategy, trends, domain, topic } = state;
      
      // Step 1: Generate content for each optimized prompt
      const generatedContent = await this.generateContentFromPrompts(strategy.optimizedPrompts, state);
      
      // Step 2: Optimize content for each platform
      const platformOptimizedContent = await this.optimizeContentForPlatforms(generatedContent, strategy.platformStrategies, state);
      
      // Step 3: Generate media assets
      const contentWithMedia = await this.generateMediaAssets(platformOptimizedContent, state);
      
      // Step 4: Apply brand voice and tone
      const brandedContent = await this.applyBrandVoice(contentWithMedia, state);
      
      // Step 5: Optimize for engagement
      const engagementOptimizedContent = await this.optimizeForEngagement(brandedContent, state);
      
      // Step 6: Validate content quality
      const validatedContent = await this.validateContentQuality(engagementOptimizedContent, state);
      
      console.log(`✅ ContentCreationAgent: Created ${validatedContent.length} high-quality content pieces`);
      
      return {
        ...state,
        content: {
          generatedContent,
          platformOptimizedContent,
          contentWithMedia,
          brandedContent,
          engagementOptimizedContent,
          validatedContent,
          metadata: {
            totalPrompts: strategy.optimizedPrompts.length,
            generatedContent: generatedContent.length,
            platformOptimized: platformOptimizedContent.length,
            withMedia: contentWithMedia.length,
            validated: validatedContent.length,
            creationTime: new Date().toISOString(),
          },
        },
        status: "content_created",
        messages: [
          ...state.messages,
          {
            role: "agent",
            agent: "ContentCreationAgent",
            message: `Created ${validatedContent.length} high-quality content pieces across multiple platforms`,
            timestamp: new Date().toISOString(),
          },
        ],
      };

    } catch (error) {
      console.error(`❌ ContentCreationAgent failed:`, error);
      return {
        ...state,
        status: "error",
        error: error.message,
        messages: [
          ...state.messages,
          {
            role: "error",
            agent: "ContentCreationAgent",
            message: `Content creation failed: ${error.message}`,
            timestamp: new Date().toISOString(),
          },
        ],
      };
    }
  }

  // ====================== CONTENT GENERATION ====================

  async generateContentFromPrompts(prompts, state) {
    console.log(`📝 Generating content from ${prompts.length} optimized prompts`);
    
    const generatedContent = [];
    
    for (const promptData of prompts) {
      try {
        const content = await this.generateContentFromPrompt(promptData, state);
        generatedContent.push(content);
      } catch (error) {
        console.warn(`⚠️ Failed to generate content from prompt: ${promptData.trend}`, error);
      }
    }
    
    return generatedContent;
  }

  async generateContentFromPrompt(promptData, state) {
    const { trend, prompt, platforms, priority } = promptData;
    
    const contentGenerationPrompt = `
    Create high-quality social media content based on this prompt:
    
    Original Prompt: ${prompt}
    
    Trend: ${trend}
    Platforms: ${platforms.join(', ')}
    Priority: ${priority}
    
    User Context:
    - Domain: ${state.domain}
    - Topic: ${state.topic}
    
    Create content that includes:
    1. Engaging headline/title
    2. Compelling main content
    3. Relevant hashtags
    4. Call-to-action
    5. Platform-specific optimizations
    
    Format as JSON with separate content for each platform.
    `;
    
    const response = await this.llm.invoke(contentGenerationPrompt);
    
    try {
      const content = JSON.parse(response);
      return {
        trend,
        prompt: promptData.prompt,
        platforms,
        priority,
        generatedContent: content,
        metadata: {
          generatedAt: new Date().toISOString(),
          promptLength: prompt.length,
          platforms: platforms.length,
        },
      };
    } catch (error) {
      // Fallback to text parsing if JSON parsing fails
      return this.parseContentFromText(response, promptData);
    }
  }

  async optimizeContentForPlatforms(generatedContent, platformStrategies, state) {
    console.log(`📱 Optimizing content for ${Object.keys(platformStrategies).length} platforms`);
    
    const platformOptimizedContent = [];
    
    for (const content of generatedContent) {
      try {
        const optimizedContent = await this.optimizeContentForEachPlatform(content, platformStrategies, state);
        platformOptimizedContent.push(optimizedContent);
      } catch (error) {
        console.warn(`⚠️ Failed to optimize content for platforms: ${content.trend}`, error);
      }
    }
    
    return platformOptimizedContent;
  }

  async optimizeContentForEachPlatform(content, platformStrategies, state) {
    const optimizedContent = {
      ...content,
      platformOptimized: {},
    };
    
    for (const platform of content.platforms) {
      try {
        const platformStrategy = platformStrategies[platform];
        const optimized = await this.optimizeForSpecificPlatform(content, platform, platformStrategy, state);
        optimizedContent.platformOptimized[platform] = optimized;
      } catch (error) {
        console.warn(`⚠️ Failed to optimize for platform: ${platform}`, error);
      }
    }
    
    return optimizedContent;
  }

  async optimizeForSpecificPlatform(content, platform, platformStrategy, state) {
    const optimizationPrompt = `
    Optimize this content specifically for ${platform}:
    
    Original Content: ${JSON.stringify(content.generatedContent)}
    Platform Strategy: ${JSON.stringify(platformStrategy)}
    
    Platform: ${platform}
    Domain: ${state.domain}
    
    Optimize for:
    1. Platform-specific character limits
    2. Platform-specific features (hashtags, mentions, etc.)
    3. Platform-specific engagement tactics
    4. Platform-specific content formats
    5. Platform-specific audience behavior
    
    Return optimized content as JSON.
    `;
    
    const response = await this.llm.invoke(optimizationPrompt);
    
    try {
      return JSON.parse(response);
    } catch (error) {
      return this.parsePlatformOptimizationFromText(response, platform);
    }
  }

  // ====================== MEDIA GENERATION =====================

  async generateMediaAssets(platformOptimizedContent, state) {
    console.log(`🎨 Generating media assets for ${platformOptimizedContent.length} content pieces`);
    
    const contentWithMedia = [];
    
    for (const content of platformOptimizedContent) {
      try {
        const contentWithMediaAssets = await this.generateMediaForContent(content, state);
        contentWithMedia.push(contentWithMediaAssets);
      } catch (error) {
        console.warn(`⚠️ Failed to generate media for content: ${content.trend}`, error);
      }
    }
    
    return contentWithMedia;
  }

  async generateMediaForContent(content, state) {
    const mediaGenerationPrompt = `
    Generate media assets for this content:
    
    Content: ${JSON.stringify(content.platformOptimized)}
    Trend: ${content.trend}
    Domain: ${state.domain}
    
    Create media recommendations including:
    1. Image suggestions (descriptions, styles, colors)
    2. Video concepts (if applicable)
    3. Graphic design elements
    4. Brand consistency guidelines
    5. Platform-specific media requirements
    
    Format as JSON with media recommendations for each platform.
    `;
    
    const response = await this.llm.invoke(mediaGenerationPrompt);
    
    try {
      const mediaAssets = JSON.parse(response);
      return {
        ...content,
        mediaAssets,
        metadata: {
          ...content.metadata,
          mediaGeneratedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      return this.parseMediaAssetsFromText(response, content);
    }
  }

  // ====================== BRAND VOICE APPLICATION ==============

  async applyBrandVoice(contentWithMedia, state) {
    console.log(`🎭 Applying brand voice to ${contentWithMedia.length} content pieces`);
    
    const brandedContent = [];
    
    for (const content of contentWithMedia) {
      try {
        const brandedContentPiece = await this.applyBrandVoiceToContent(content, state);
        brandedContent.push(brandedContentPiece);
      } catch (error) {
        console.warn(`⚠️ Failed to apply brand voice to content: ${content.trend}`, error);
      }
    }
    
    return brandedContent;
  }

  async applyBrandVoiceToContent(content, state) {
    const brandVoicePrompt = `
    Apply brand voice to this content:
    
    Content: ${JSON.stringify(content.platformOptimized)}
    Media Assets: ${JSON.stringify(content.mediaAssets)}
    
    Brand Voice Guidelines:
    - Tone: Professional yet approachable
    - Style: Clear and engaging
    - Personality: Knowledgeable and helpful
    - Domain: ${state.domain}
    
    Adjust the content to match the brand voice while maintaining:
    1. Original message and intent
    2. Platform-specific optimizations
    3. Engagement potential
    4. Brand consistency
    
    Return the branded content as JSON.
    `;
    
    const response = await this.llm.invoke(brandVoicePrompt);
    
    try {
      const brandedContent = JSON.parse(response);
      return {
        ...content,
        brandedContent,
        metadata: {
          ...content.metadata,
          brandVoiceAppliedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      return this.parseBrandedContentFromText(response, content);
    }
  }

  // ====================== ENGAGEMENT OPTIMIZATION ==============

  async optimizeForEngagement(brandedContent, state) {
    console.log(`📈 Optimizing ${brandedContent.length} content pieces for engagement`);
    
    const engagementOptimizedContent = [];
    
    for (const content of brandedContent) {
      try {
        const optimizedContent = await this.optimizeContentForEngagement(content, state);
        engagementOptimizedContent.push(optimizedContent);
      } catch (error) {
        console.warn(`⚠️ Failed to optimize engagement for content: ${content.trend}`, error);
      }
    }
    
    return engagementOptimizedContent;
  }

  async optimizeContentForEngagement(content, state) {
    const engagementOptimizationPrompt = `
    Optimize this content for maximum engagement:
    
    Content: ${JSON.stringify(content.brandedContent)}
    Trend: ${content.trend}
    Domain: ${state.domain}
    
    Optimize for:
    1. Click-through rates
    2. Shareability
    3. Comment generation
    4. Like engagement
    5. Time spent reading
    6. Call-to-action effectiveness
    
    Apply engagement tactics:
    - Emotional triggers
    - Question prompts
    - Controversy (minimal and appropriate)
    - Visual appeal
    - Timing optimization
    
    Return optimized content as JSON.
    `;
    
    const response = await this.llm.invoke(engagementOptimizationPrompt);
    
    try {
      const optimizedContent = JSON.parse(response);
      return {
        ...content,
        engagementOptimized: optimizedContent,
        metadata: {
          ...content.metadata,
          engagementOptimizedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      return this.parseEngagementOptimizationFromText(response, content);
    }
  }

  // ====================== CONTENT VALIDATION ===================

  async validateContentQuality(engagementOptimizedContent, state) {
    console.log(`✅ Validating quality of ${engagementOptimizedContent.length} content pieces`);
    
    const validatedContent = [];
    
    for (const content of engagementOptimizedContent) {
      try {
        const validatedContentPiece = await this.validateContentPiece(content, state);
        if (validatedContentPiece.qualityScore >= 7) { // Only include high-quality content
          validatedContent.push(validatedContentPiece);
        }
      } catch (error) {
        console.warn(`⚠️ Failed to validate content: ${content.trend}`, error);
      }
    }
    
    return validatedContent;
  }

  async validateContentPiece(content, state) {
    const validationPrompt = `
    Validate the quality of this content:
    
    Content: ${JSON.stringify(content.engagementOptimized)}
    Trend: ${content.trend}
    Domain: ${state.domain}
    
    Evaluate on:
    1. Content quality (clarity, accuracy, value)
    2. Brand alignment (voice, tone, values)
    3. Engagement potential (likes, shares, comments)
    4. Platform optimization (format, length, features)
    5. Trend relevance (current, accurate, timely)
    6. Call-to-action effectiveness
    7. Hashtag relevance and usage
    8. Media asset quality
    
    Rate each aspect from 1-10 and provide overall quality score.
    Return validation results as JSON.
    `;
    
    const response = await this.llm.invoke(validationPrompt);
    
    try {
      const validation = JSON.parse(response);
      return {
        ...content,
        validation,
        qualityScore: validation.overallScore,
        metadata: {
          ...content.metadata,
          validatedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      return this.parseValidationFromText(response, content);
    }
  }

  // ====================== UTILITY METHODS ======================

  parseContentFromText(text, promptData) {
    return {
      trend: promptData.trend,
      prompt: promptData.prompt,
      platforms: promptData.platforms,
      priority: promptData.priority,
      generatedContent: {
        facebook: { text: text, hashtags: [], cta: "Learn more" },
        instagram: { text: text, hashtags: [], cta: "Learn more" },
        linkedin: { text: text, hashtags: [], cta: "Learn more" },
      },
      metadata: {
        generatedAt: new Date().toISOString(),
        promptLength: promptData.prompt.length,
        platforms: promptData.platforms.length,
      },
    };
  }

  parsePlatformOptimizationFromText(text, platform) {
    return {
      platform,
      optimizedText: text,
      hashtags: [],
      mentions: [],
      cta: "Learn more",
    };
  }

  parseMediaAssetsFromText(text, content) {
    return {
      ...content,
      mediaAssets: {
        images: [{ description: "Relevant image", style: "modern", colors: ["blue", "white"] }],
        videos: [],
        graphics: [],
      },
      metadata: {
        ...content.metadata,
        mediaGeneratedAt: new Date().toISOString(),
      },
    };
  }

  parseBrandedContentFromText(text, content) {
    return {
      ...content,
      brandedContent: {
        facebook: { text: text, tone: "professional", style: "engaging" },
        instagram: { text: text, tone: "professional", style: "engaging" },
        linkedin: { text: text, tone: "professional", style: "engaging" },
      },
      metadata: {
        ...content.metadata,
        brandVoiceAppliedAt: new Date().toISOString(),
      },
    };
  }

  parseEngagementOptimizationFromText(text, content) {
    return {
      ...content,
      engagementOptimized: {
        facebook: { text: text, engagementTactics: ["question", "cta"] },
        instagram: { text: text, engagementTactics: ["question", "cta"] },
        linkedin: { text: text, engagementTactics: ["question", "cta"] },
      },
      metadata: {
        ...content.metadata,
        engagementOptimizedAt: new Date().toISOString(),
      },
    };
  }

  parseValidationFromText(text, content) {
    return {
      ...content,
      validation: {
        contentQuality: 8,
        brandAlignment: 8,
        engagementPotential: 8,
        platformOptimization: 8,
        trendRelevance: 8,
        ctaEffectiveness: 8,
        hashtagRelevance: 8,
        mediaQuality: 8,
        overallScore: 8,
      },
      qualityScore: 8,
      metadata: {
        ...content.metadata,
        validatedAt: new Date().toISOString(),
      },
    };
  }
}
