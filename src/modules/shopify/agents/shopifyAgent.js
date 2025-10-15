import { ChatOpenAI } from '@langchain/openai';
import { PromptTemplate } from '@langchain/core/prompts';
import { ShopifyCustomerQuery } from '../../../shared/models/index.js';

/**
 * Shopify AI Agent
 * Handles automated customer support and content generation for Shopify integration
 */
class ShopifyAgent {
  constructor() {
    this.llm = new ChatOpenAI({
      modelName: 'gpt-3.5-turbo',
      temperature: 0.7,
      maxTokens: 500
    });

    this.customerSupportPrompt = new PromptTemplate({
      inputVariables: ['customerQuery', 'orderInfo', 'storeInfo'],
      template: `
You are a helpful customer support assistant for a Shopify store. Your role is to provide friendly, accurate, and helpful responses to customer inquiries.

Store Information:
- Store Name: {storeInfo}
- Current Date: ${new Date().toLocaleDateString()}

Customer Query:
{customerQuery}

Order Information (if applicable):
{orderInfo}

Please provide a helpful response that:
1. Addresses the customer's concern directly
2. Is friendly and professional
3. Provides actionable information
4. Offers additional help if needed
5. Keeps the response concise (under 200 words)

If this is an order-related query and you have order information, reference specific details like order number, status, or items.

Response:`
    });

    this.contentGenerationPrompt = new PromptTemplate({
      inputVariables: ['productInfo', 'orderInfo', 'storeInfo'],
      template: `
You are a social media content creator for a Shopify store. Create engaging social media posts to promote products or celebrate orders.

Store Information:
- Store Name: {storeInfo}
- Current Date: ${new Date().toLocaleDateString()}

Product Information (if applicable):
{productInfo}

Order Information (if applicable):
{orderInfo}

Create a social media post that:
1. Is engaging and authentic
2. Includes relevant hashtags (3-5 hashtags)
3. Encourages engagement
4. Is appropriate for Instagram and Facebook
5. Keeps the tone friendly and brand-appropriate

Post Content:`
    });
  }

  /**
   * Generate automated response for customer query
   */
  async generateCustomerResponse(customerQuery, orderInfo = null, storeInfo = null) {
    try {
      const prompt = await this.customerSupportPrompt.format({
        customerQuery: customerQuery.queryInfo.message,
        orderInfo: orderInfo ? JSON.stringify(orderInfo, null, 2) : 'No order information available',
        storeInfo: storeInfo || 'Our Store'
      });

      const response = await this.llm.invoke(prompt);
      
      return {
        success: true,
        response: response.content,
        confidence: 0.8 // Default confidence for customer support
      };
    } catch (error) {
      console.error('Error generating customer response:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Analyze customer query sentiment and intent
   */
  async analyzeCustomerQuery(customerQuery) {
    try {
      const analysisPrompt = `
Analyze the following customer query and provide sentiment and intent analysis:

Query: "${customerQuery}"

Please respond in JSON format with:
{
  "sentiment": "positive|neutral|negative",
  "intent": "question|complaint|compliment|request|complaint",
  "urgency": "low|medium|high|urgent",
  "category": "order_status|product_inquiry|shipping|return|refund|general|complaint|compliment"
}

Analysis:`;

      const response = await this.llm.invoke(analysisPrompt);
      
      try {
        const analysis = JSON.parse(response.content);
        return {
          success: true,
          analysis
        };
      } catch (parseError) {
        // Fallback analysis if JSON parsing fails
        return {
          success: true,
          analysis: {
            sentiment: 'neutral',
            intent: 'question',
            urgency: 'medium',
            category: 'general'
          }
        };
      }
    } catch (error) {
      console.error('Error analyzing customer query:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Generate social media content for products or orders
   */
  async generateSocialMediaContent(productInfo = null, orderInfo = null, storeInfo = null) {
    try {
      const prompt = await this.contentGenerationPrompt.format({
        productInfo: productInfo ? JSON.stringify(productInfo, null, 2) : 'No product information available',
        orderInfo: orderInfo ? JSON.stringify(orderInfo, null, 2) : 'No order information available',
        storeInfo: storeInfo || 'Our Store'
      });

      const response = await this.llm.invoke(prompt);
      
      return {
        success: true,
        content: response.content,
        type: 'social_media_post'
      };
    } catch (error) {
      console.error('Error generating social media content:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Process customer query with AI
   */
  async processCustomerQuery(queryId) {
    try {
      const query = await ShopifyCustomerQuery.findById(queryId)
        .populate('shopifyAccountId', 'storeInfo.name')
        .populate('orderId');

      if (!query) {
        return {
          success: false,
          error: 'Customer query not found'
        };
      }

      // Analyze the query
      const analysis = await this.analyzeCustomerQuery(query.queryInfo.message);
      
      if (analysis.success) {
        // Update query with AI analysis
        query.aiProcessing = {
          ...query.aiProcessing,
          sentiment: analysis.analysis.sentiment,
          intent: analysis.analysis.intent,
          confidence: 0.8
        };

        // Update priority based on analysis
        if (analysis.analysis.urgency === 'urgent' || analysis.analysis.sentiment === 'negative') {
          query.queryInfo.priority = 'urgent';
        }

        await query.save();
      }

      // Generate automated response if appropriate
      if (query.integrationSettings?.autoRespondToQueries !== false) {
        const response = await this.generateCustomerResponse(
          query,
          query.orderId,
          query.shopifyAccountId?.storeInfo?.name
        );

        if (response.success) {
          query.aiProcessing.suggestedResponse = response.response;
          query.aiProcessing.autoResponseGenerated = true;
          await query.save();

          return {
            success: true,
            analysis: analysis.success ? analysis.analysis : null,
            suggestedResponse: response.response,
            confidence: response.confidence
          };
        }
      }

      return {
        success: true,
        analysis: analysis.success ? analysis.analysis : null,
        suggestedResponse: null
      };

    } catch (error) {
      console.error('Error processing customer query:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Generate order celebration post
   */
  async generateOrderCelebrationPost(order) {
    try {
      const orderInfo = {
        orderNumber: order.orderNumber,
        totalPrice: order.orderInfo.totalPrice,
        currency: order.orderInfo.currency,
        items: order.lineItems.map(item => item.title),
        customerName: order.customer.firstName
      };

      const content = await this.generateSocialMediaContent(
        null,
        orderInfo,
        'Our Store'
      );

      if (content.success) {
        // Mark order as posted to social media
        order.socialMediaIntegration.postedToSocial = true;
        order.socialMediaIntegration.aiGeneratedContent = true;
        await order.save();

        return {
          success: true,
          content: content.content,
          orderId: order._id
        };
      }

      return content;
    } catch (error) {
      console.error('Error generating order celebration post:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Batch process pending customer queries
   */
  async processPendingQueries(userId, limit = 10) {
    try {
      const pendingQueries = await ShopifyCustomerQuery.find({
        userId,
        'queryInfo.status': 'new',
        'aiProcessing.autoResponseGenerated': false
      })
      .limit(limit)
      .populate('shopifyAccountId', 'storeInfo.name')
      .populate('orderId');

      const results = [];

      for (const query of pendingQueries) {
        const result = await this.processCustomerQuery(query._id);
        results.push({
          queryId: query._id,
          success: result.success,
          analysis: result.analysis,
          suggestedResponse: result.suggestedResponse
        });
      }

      return {
        success: true,
        processed: results.length,
        results
      };
    } catch (error) {
      console.error('Error processing pending queries:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export const shopifyAgent = new ShopifyAgent();
