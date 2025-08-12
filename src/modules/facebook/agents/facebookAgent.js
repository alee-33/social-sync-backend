import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";

export class FacebookAgent {
  constructor() {
    this.model = new ChatOpenAI({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: "gpt-4o",
      temperature: 0.7,
    });
  }

  async generatePost({ topic, imageUrl, tone = 'engaging', audience = 'general' }) {
    const prompt = ChatPromptTemplate.fromMessages([
      ["system", `You are a creative Facebook post writer. 
       Write posts that are ${tone} and suitable for a ${audience} audience.
       Keep posts concise but engaging, use appropriate hashtags, and encourage interaction.
       If an image is provided, reference it naturally in the post.`],
      ["user", "Write a Facebook post about: {topic}"],
    ]);

    try {
      const formattedPrompt = await prompt.formatMessages({ topic });
      const response = await this.model.call(formattedPrompt);
      const message = response.content.trim();
      
      return { 
        message, 
        imageUrl,
        metadata: {
          topic,
          tone,
          audience,
          generatedAt: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Facebook Agent Error:', error);
      throw new Error('Failed to generate Facebook post content');
    }
  }

  async generateComment({ postContent, sentiment = 'positive' }) {
    const prompt = ChatPromptTemplate.fromMessages([
      ["system", `You are writing a ${sentiment} comment for a Facebook post. 
       Keep it authentic, brief, and engaging. Use appropriate emojis.`],
      ["user", "Write a comment for this Facebook post: {postContent}"],
    ]);

    try {
      const formattedPrompt = await prompt.formatMessages({ postContent });
      const response = await this.model.call(formattedPrompt);
      const comment = response.content.trim();
      
      return { 
        comment,
        metadata: {
          sentiment,
          generatedAt: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Facebook Comment Agent Error:', error);
      throw new Error('Failed to generate Facebook comment');
    }
  }
}

export const facebookAgent = new FacebookAgent();

// Backward compatibility
export async function generateFacebookPost(params) {
  return facebookAgent.generatePost(params);
}

export default facebookAgent;
