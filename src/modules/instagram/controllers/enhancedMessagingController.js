import { instagramMessagingService } from '../services/enhancedMessagingService.js';
import { successResponse, errorResponse } from '../../../shared/utils/response.js';

export class InstagramMessagingController {
  // Send text message
  async sendTextMessage(req, res) {
    try {
      const { userId } = req.params;
      const { recipient_id, message_text } = req.body;

      if (!recipient_id || !message_text) {
        return errorResponse(res, 'recipient_id and message_text are required', 400);
      }

      const result = await instagramMessagingService.sendTextMessage(userId, recipient_id, message_text);
      
      return successResponse(res, result, 'Text message sent successfully');
    } catch (error) {
      console.error('Send text message error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Send media message
  async sendMediaMessage(req, res) {
    try {
      const { userId } = req.params;
      const { recipient_id, media_type, media_url, caption } = req.body;

      if (!recipient_id || !media_type || !media_url) {
        return errorResponse(res, 'recipient_id, media_type, and media_url are required', 400);
      }

      const result = await instagramMessagingService.sendMediaMessage(userId, recipient_id, {
        media_type,
        media_url,
        caption
      });
      
      return successResponse(res, result, 'Media message sent successfully');
    } catch (error) {
      console.error('Send media message error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Send quick reply message
  async sendQuickReplyMessage(req, res) {
    try {
      const { userId } = req.params;
      const { recipient_id, message_text, quick_replies } = req.body;

      if (!recipient_id || !message_text || !Array.isArray(quick_replies)) {
        return errorResponse(res, 'recipient_id, message_text, and quick_replies array are required', 400);
      }

      const result = await instagramMessagingService.sendQuickReplyMessage(userId, recipient_id, message_text, quick_replies);
      
      return successResponse(res, result, 'Quick reply message sent successfully');
    } catch (error) {
      console.error('Send quick reply message error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Send ice breaker message
  async sendIceBreakerMessage(req, res) {
    try {
      const { userId } = req.params;
      const { recipient_id, question, call_to_actions } = req.body;

      if (!recipient_id || !question || !Array.isArray(call_to_actions)) {
        return errorResponse(res, 'recipient_id, question, and call_to_actions array are required', 400);
      }

      const result = await instagramMessagingService.sendIceBreakerMessage(userId, recipient_id, {
        question,
        call_to_actions
      });
      
      return successResponse(res, result, 'Ice breaker message sent successfully');
    } catch (error) {
      console.error('Send ice breaker message error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get conversations
  async getConversations(req, res) {
    try {
      const { userId } = req.params;
      const { limit, before, after, fields } = req.query;

      const options = {
        limit: limit ? parseInt(limit) : 25,
        before,
        after,
        fields
      };

      const result = await instagramMessagingService.getConversations(userId, options);
      
      return successResponse(res, result, 'Conversations retrieved successfully');
    } catch (error) {
      console.error('Get conversations error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get conversation messages
  async getConversationMessages(req, res) {
    try {
      const { userId, conversationId } = req.params;
      const { limit, before, after, fields } = req.query;

      const options = {
        limit: limit ? parseInt(limit) : 25,
        before,
        after,
        fields
      };

      const result = await instagramMessagingService.getConversationMessages(userId, conversationId, options);
      
      return successResponse(res, result, 'Conversation messages retrieved successfully');
    } catch (error) {
      console.error('Get conversation messages error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Mark conversation as read
  async markConversationAsRead(req, res) {
    try {
      const { userId, conversationId } = req.params;

      const result = await instagramMessagingService.markConversationAsRead(userId, conversationId);
      
      return successResponse(res, result, 'Conversation marked as read');
    } catch (error) {
      console.error('Mark conversation as read error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get user profile
  async getUserProfile(req, res) {
    try {
      const { userId, igUserId } = req.params;

      const profile = await instagramMessagingService.getUserProfile(userId, igUserId);
      
      return successResponse(res, profile, 'User profile retrieved successfully');
    } catch (error) {
      console.error('Get user profile error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Setup ice breakers
  async setupIceBreakers(req, res) {
    try {
      const { userId } = req.params;
      const { questions } = req.body;

      if (!Array.isArray(questions) || questions.length === 0) {
        return errorResponse(res, 'questions array is required and cannot be empty', 400);
      }

      const result = await instagramMessagingService.setupIceBreakers(userId, { questions });
      
      return successResponse(res, result, 'Ice breakers setup successfully');
    } catch (error) {
      console.error('Setup ice breakers error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get messaging insights
  async getMessagingInsights(req, res) {
    try {
      const { userId } = req.params;
      const { metric, period, since, until } = req.query;

      const options = {
        metric,
        period,
        since,
        until
      };

      const insights = await instagramMessagingService.getMessagingInsights(userId, options);
      
      return successResponse(res, insights, 'Messaging insights retrieved successfully');
    } catch (error) {
      console.error('Get messaging insights error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Create automated flow
  async createAutomatedFlow(req, res) {
    try {
      const { userId } = req.params;
      const flowData = req.body;

      const result = await instagramMessagingService.createAutomatedFlow(userId, flowData);
      
      return successResponse(res, result, 'Automated flow created successfully');
    } catch (error) {
      console.error('Create automated flow error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Handle webhook messages
  async handleWebhook(req, res) {
    try {
      const webhookData = req.body;

      // Verify webhook (you should implement proper webhook verification)
      const result = await instagramMessagingService.handleIncomingMessage(webhookData);
      
      return successResponse(res, result, 'Webhook processed successfully');
    } catch (error) {
      console.error('Handle webhook error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Bulk send messages
  async bulkSendMessages(req, res) {
    try {
      const { userId } = req.params;
      const { messages } = req.body;

      if (!Array.isArray(messages) || messages.length === 0) {
        return errorResponse(res, 'messages array is required and cannot be empty', 400);
      }

      const results = [];
      const errors = [];

      for (let i = 0; i < messages.length; i++) {
        const message = messages[i];
        try {
          let result;

          switch (message.type) {
            case 'text':
              result = await instagramMessagingService.sendTextMessage(
                userId, 
                message.recipient_id, 
                message.message_text
              );
              break;
            case 'media':
              result = await instagramMessagingService.sendMediaMessage(
                userId, 
                message.recipient_id, 
                {
                  media_type: message.media_type,
                  media_url: message.media_url,
                  caption: message.caption
                }
              );
              break;
            case 'quick_reply':
              result = await instagramMessagingService.sendQuickReplyMessage(
                userId, 
                message.recipient_id, 
                message.message_text, 
                message.quick_replies
              );
              break;
            default:
              throw new Error(`Unsupported message type: ${message.type}`);
          }

          results.push({
            index: i,
            success: true,
            result
          });

          // Small delay between messages to avoid rate limiting
          if (i < messages.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        } catch (error) {
          errors.push({
            index: i,
            error: error.message,
            message_data: message
          });
        }
      }

      return successResponse(res, {
        total_messages: messages.length,
        successful_messages: results.length,
        failed_messages: errors.length,
        results,
        errors
      }, 'Bulk send messages completed');
    } catch (error) {
      console.error('Bulk send messages error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get conversation statistics
  async getConversationStats(req, res) {
    try {
      const { userId } = req.params;

      // Get all conversations
      const conversations = await instagramMessagingService.getConversations(userId, { limit: 100 });

      // Calculate statistics
      const stats = {
        total_conversations: conversations.conversations.length,
        unread_conversations: conversations.conversations.filter(conv => conv.unread_count > 0).length,
        total_unread_messages: conversations.conversations.reduce((sum, conv) => sum + (conv.unread_count || 0), 0),
        recent_conversations: conversations.conversations.filter(conv => {
          const lastUpdate = new Date(conv.updated_time);
          const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
          return lastUpdate > oneDayAgo;
        }).length
      };

      return successResponse(res, stats, 'Conversation statistics retrieved successfully');
    } catch (error) {
      console.error('Get conversation stats error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get specific message details
  async getMessage(req, res) {
    try {
      const { userId, messageId } = req.params;

      const message = await instagramMessagingService.getMessage(userId, messageId);
      
      return successResponse(res, message, 'Message retrieved successfully');
    } catch (error) {
      console.error('Get message error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Update message status (Limited by Instagram API)
  async updateMessageStatus(req, res) {
    try {
      const { userId, messageId } = req.params;
      const { status } = req.body;

      const result = await instagramMessagingService.updateMessageStatus(userId, messageId, status);
      
      return successResponse(res, result, 'Message status update attempted');
    } catch (error) {
      console.error('Update message status error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Delete message (Limited by Instagram API)
  async deleteMessage(req, res) {
    try {
      const { userId, messageId } = req.params;

      const result = await instagramMessagingService.deleteMessage(userId, messageId);
      
      return successResponse(res, result, 'Message deletion attempted');
    } catch (error) {
      console.error('Delete message error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Archive conversation
  async archiveConversation(req, res) {
    try {
      const { userId, conversationId } = req.params;

      const result = await instagramMessagingService.archiveConversation(userId, conversationId);
      
      return successResponse(res, result, 'Conversation archive attempted');
    } catch (error) {
      console.error('Archive conversation error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Search messages
  async searchMessages(req, res) {
    try {
      const { userId } = req.params;
      const { query, limit, conversation_id, date_from, date_to } = req.query;

      if (!query) {
        return errorResponse(res, 'Search query is required', 400);
      }

      const options = {
        limit: limit ? parseInt(limit) : 25,
        conversation_id,
        date_from,
        date_to
      };

      const results = await instagramMessagingService.searchMessages(userId, query, options);
      
      return successResponse(res, results, 'Message search completed');
    } catch (error) {
      console.error('Search messages error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Get conversation analytics
  async getConversationAnalytics(req, res) {
    try {
      const { userId, conversationId } = req.params;
      const { period, since, until } = req.query;

      const options = {
        period,
        since,
        until
      };

      const analytics = await instagramMessagingService.getConversationAnalytics(userId, conversationId, options);
      
      return successResponse(res, analytics, 'Conversation analytics retrieved successfully');
    } catch (error) {
      console.error('Get conversation analytics error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }

  // Bulk mark conversations as read
  async bulkMarkConversationsRead(req, res) {
    try {
      const { userId } = req.params;
      const { conversation_ids } = req.body;

      if (!Array.isArray(conversation_ids) || conversation_ids.length === 0) {
        return errorResponse(res, 'conversation_ids array is required and cannot be empty', 400);
      }

      const result = await instagramMessagingService.bulkMarkConversationsRead(userId, conversation_ids);
      
      return successResponse(res, result, 'Bulk mark conversations as read completed');
    } catch (error) {
      console.error('Bulk mark conversations read error:', error);
      return errorResponse(res, error.message, 500, error);
    }
  }
}

export const instagramMessagingController = new InstagramMessagingController();
export default instagramMessagingController;
