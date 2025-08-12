import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";

export class InstagramAgent {
  constructor() {
    this.model = new ChatOpenAI({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: "gpt-4o",
      temperature: 0.7,
    });
  }

  async generateCaption({ topic, imageUrl, style = 'trendy', hashtags = true, audience = 'general' }) {
    const hashtagInstruction = hashtags 
      ? "Include relevant and popular hashtags at the end." 
      : "Do not include hashtags.";
    
    const prompt = ChatPromptTemplate.fromMessages([
      ["system", `You are a creative Instagram caption writer. 
       Write captions that are ${style} and suitable for a ${audience} audience.
       Keep captions engaging, authentic, and optimized for Instagram engagement.
       ${hashtagInstruction}
       If an image is provided, reference it naturally in the caption.`],
      ["user", "Write an Instagram caption about: {topic}"],
    ]);

    try {
      const formattedPrompt = await prompt.formatMessages({ topic });
      const response = await this.model.call(formattedPrompt);
      const caption = response.content.trim();
      
      return { 
        caption, 
        imageUrl,
        metadata: {
          topic,
          style,
          audience,
          includesHashtags: hashtags,
          generatedAt: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Instagram Agent Error:', error);
      throw new Error('Failed to generate Instagram caption');
    }
  }

  async generateStoryText({ topic, style = 'casual', audience = 'general' }) {
    const prompt = ChatPromptTemplate.fromMessages([
      ["system", `You are writing Instagram story text that is ${style} and suitable for a ${audience} audience. 
       Keep it short, engaging, and perfect for story format. Use emojis appropriately.`],
      ["user", "Write Instagram story text about: {topic}"],
    ]);

    try {
      const formattedPrompt = await prompt.formatMessages({ topic });
      const response = await this.model.call(formattedPrompt);
      const storyText = response.content.trim();
      
      return { 
        storyText,
        metadata: {
          topic,
          style,
          audience,
          generatedAt: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Instagram Story Agent Error:', error);
      throw new Error('Failed to generate Instagram story text');
    }
  }

  async generateReelCaption({ topic, duration = 'short', style = 'engaging', audience = 'general' }) {
    const durationNote = duration === 'short' 
      ? "Keep it concise for short-form content." 
      : "Make it more detailed for longer content.";
    
    const prompt = ChatPromptTemplate.fromMessages([
      ["system", `You are writing Instagram Reel captions that are ${style} and suitable for a ${audience} audience. 
       ${durationNote} Use trending language and include call-to-actions. Add relevant hashtags.`],
      ["user", "Write an Instagram Reel caption about: {topic}"],
    ]);

    try {
      const formattedPrompt = await prompt.formatMessages({ topic });
      const response = await this.model.call(formattedPrompt);
      const caption = response.content.trim();
      
      return { 
        caption,
        metadata: {
          topic,
          duration,
          style,
          audience,
          generatedAt: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Instagram Reel Agent Error:', error);
      throw new Error('Failed to generate Instagram Reel caption');
    }
  }

  async generateHashtags({ topic, niche, count = 10 }) {
    const prompt = ChatPromptTemplate.fromMessages([
      ["system", `You are a hashtag expert. Generate ${count} relevant, popular, and trending hashtags for ${niche} content. 
       Mix popular hashtags with niche-specific ones for better reach and engagement.`],
      ["user", "Generate hashtags for: {topic}"],
    ]);

    try {
      const formattedPrompt = await prompt.formatMessages({ topic });
      const response = await this.model.call(formattedPrompt);
      const hashtagText = response.content.trim();
      
      // Extract hashtags from the response
      const hashtags = hashtagText.match(/#\w+/g) || [];
      
      return { 
        hashtags,
        hashtagText,
        metadata: {
          topic,
          niche,
          count,
          generatedAt: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Instagram Hashtag Agent Error:', error);
      throw new Error('Failed to generate Instagram hashtags');
    }
  }
}

export const instagramAgent = new InstagramAgent();

// Backward compatibility
export async function generateInstagramCaption(params) {
  return instagramAgent.generateCaption(params);
}

export default instagramAgent;
