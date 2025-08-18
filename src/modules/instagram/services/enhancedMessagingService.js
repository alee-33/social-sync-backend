import axios from 'axios';
import { instagramAuthService } from './enhancedAuthService.js';

class InstagramMessagingService {
  constructor() {
    this.baseUrl = 'https://graph.instagram.com';
    this.facebookBaseUrl = 'https://graph.facebook.com';
    this.apiVersion = 'v23.0';
  }

  /**
   * Send a text message
   */
  async sendTextMessage(userId, recipientId, messageText) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;
      const accountId = user.instagramBusinessId || user.instagramUserId;

      const messageData = {
        recipient: {
          id: recipientId
        },
        message: {
          text: messageText
        },
        access_token: accessToken
      };

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.post(
        `${hostUrl}/${this.apiVersion}/${accountId}/messages`,
        messageData,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        message_id: response.data.message_id,
        recipient_id: recipientId,
        success: true
      };
    } catch (error) {
      console.error('Send text message error:', error.response?.data || error.message);
      throw new Error('Failed to send text message: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Send a media message (image, video, audio)
   */
  async sendMediaMessage(userId, recipientId, mediaData) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;
      const accountId = user.instagramBusinessId || user.instagramUserId;

      const { media_type, media_url, caption = '' } = mediaData;

      const messageData = {
        recipient: {
          id: recipientId
        },
        message: {
          attachment: {
            type: media_type, // 'image', 'video', 'audio'
            payload: {
              url: media_url
            }
          }
        },
        access_token: accessToken
      };

      // Add caption if provided
      if (caption) {
        messageData.message.text = caption;
      }

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.post(
        `${hostUrl}/${this.apiVersion}/${accountId}/messages`,
        messageData,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        message_id: response.data.message_id,
        recipient_id: recipientId,
        media_type,
        success: true
      };
    } catch (error) {
      console.error('Send media message error:', error.response?.data || error.message);
      throw new Error('Failed to send media message: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Send a template message with quick replies
   */
  async sendQuickReplyMessage(userId, recipientId, messageText, quickReplies) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;
      const accountId = user.instagramBusinessId || user.instagramUserId;

      const messageData = {
        recipient: {
          id: recipientId
        },
        message: {
          text: messageText,
          quick_replies: quickReplies.map(reply => ({
            content_type: 'text',
            title: reply.title,
            payload: reply.payload
          }))
        },
        access_token: accessToken
      };

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.post(
        `${hostUrl}/${this.apiVersion}/${accountId}/messages`,
        messageData,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        message_id: response.data.message_id,
        recipient_id: recipientId,
        quick_replies_count: quickReplies.length,
        success: true
      };
    } catch (error) {
      console.error('Send quick reply message error:', error.response?.data || error.message);
      throw new Error('Failed to send quick reply message: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Send an ice breaker message
   */
  async sendIceBreakerMessage(userId, recipientId, iceBreakerData) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;
      const accountId = user.instagramBusinessId || user.instagramUserId;

      const { question, call_to_actions } = iceBreakerData;

      const messageData = {
        recipient: {
          id: recipientId
        },
        message: {
          attachment: {
            type: 'template',
            payload: {
              template_type: 'ice_breaker',
              text: question,
              call_to_actions: call_to_actions.map(action => ({
                title: action.title,
                payload: action.payload
              }))
            }
          }
        },
        access_token: accessToken
      };

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.post(
        `${hostUrl}/${this.apiVersion}/${accountId}/messages`,
        messageData,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        message_id: response.data.message_id,
        recipient_id: recipientId,
        ice_breaker_sent: true,
        success: true
      };
    } catch (error) {
      console.error('Send ice breaker message error:', error.response?.data || error.message);
      throw new Error('Failed to send ice breaker message: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Get conversations list
   */
  async getConversations(userId, options = {}) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;
      const accountId = user.instagramBusinessId || user.instagramUserId;

      const { 
        limit = 25, 
        before = null, 
        after = null,
        fields = 'id,updated_time,message_count,unread_count,participants'
      } = options;

      const params = {
        access_token: accessToken,
        fields,
        limit
      };

      if (before) params.before = before;
      if (after) params.after = after;

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.get(
        `${hostUrl}/${this.apiVersion}/${accountId}/conversations`,
        { params }
      );

      return {
        conversations: response.data.data || [],
        paging: response.data.paging || {}
      };
    } catch (error) {
      console.error('Get conversations error:', error.response?.data || error.message);
      throw new Error('Failed to get conversations: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Get messages from a conversation
   */
  async getConversationMessages(userId, conversationId, options = {}) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      const { 
        limit = 25, 
        before = null, 
        after = null,
        fields = 'id,created_time,from,to,message,attachments'
      } = options;

      const params = {
        access_token: accessToken,
        fields,
        limit
      };

      if (before) params.before = before;
      if (after) params.after = after;

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.get(
        `${hostUrl}/${this.apiVersion}/${conversationId}/messages`,
        { params }
      );

      return {
        messages: response.data.data || [],
        paging: response.data.paging || {}
      };
    } catch (error) {
      console.error('Get conversation messages error:', error.response?.data || error.message);
      throw new Error('Failed to get conversation messages: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Mark conversation as read
   */
  async markConversationAsRead(userId, conversationId) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      const data = {
        access_token: accessToken
      };

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.post(
        `${hostUrl}/${this.apiVersion}/${conversationId}/messages`,
        data,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        conversation_id: conversationId
      };
    } catch (error) {
      console.error('Mark conversation as read error:', error.response?.data || error.message);
      throw new Error('Failed to mark conversation as read: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Get user profile information from conversation
   */
  async getUserProfile(userId, igUserId) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;

      const response = await axios.get(
        `${hostUrl}/${this.apiVersion}/${igUserId}`,
        {
          params: {
            fields: 'id,username,name,profile_picture_url',
            access_token: accessToken
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Get user profile error:', error.response?.data || error.message);
      throw new Error('Failed to get user profile: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Set up automated responses (ice breakers)
   */
  async setupIceBreakers(userId, iceBreakerData) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;
      const accountId = user.instagramBusinessId || user.instagramUserId;

      const { questions } = iceBreakerData;

      const data = {
        ice_breakers: questions.map(q => ({
          question: q.question,
          call_to_actions: q.call_to_actions || []
        })),
        access_token: accessToken
      };

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.post(
        `${hostUrl}/${this.apiVersion}/${accountId}/messenger_profile`,
        data,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        ice_breakers_count: questions.length
      };
    } catch (error) {
      console.error('Setup ice breakers error:', error.response?.data || error.message);
      throw new Error('Failed to setup ice breakers: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Get messaging insights
   */
  async getMessagingInsights(userId, options = {}) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;
      const accountId = user.instagramBusinessId || user.instagramUserId;

      const { 
        metric = 'messages',
        period = 'day',
        since = null,
        until = null
      } = options;

      const params = {
        metric,
        period,
        access_token: accessToken
      };

      if (since) params.since = since;
      if (until) params.until = until;

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.get(
        `${hostUrl}/${this.apiVersion}/${accountId}/insights`,
        { params }
      );

      return response.data;
    } catch (error) {
      console.error('Get messaging insights error:', error.response?.data || error.message);
      throw new Error('Failed to get messaging insights: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Create automated response flow
   */
  async createAutomatedFlow(userId, flowData) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;
      const accountId = user.instagramBusinessId || user.instagramUserId;

      const {
        trigger_keywords = [],
        response_type = 'text',
        response_content,
        follow_up_actions = []
      } = flowData;

      // This is a simplified implementation - actual automated flows
      // would require more complex webhook handling and state management
      const automationData = {
        trigger_keywords,
        response_type,
        response_content,
        follow_up_actions,
        account_id: accountId,
        created_at: new Date().toISOString()
      };

      // Store automation rules (this would typically be in a database)
      // For now, we'll return the structure that would be stored
      return {
        success: true,
        automation_id: `auto_${Date.now()}`,
        automation_data: automationData
      };
    } catch (error) {
      console.error('Create automated flow error:', error);
      throw new Error('Failed to create automated flow: ' + error.message);
    }
  }

  /**
   * Handle incoming webhook message
   */
  async handleIncomingMessage(webhookData) {
    try {
      const { object, entry } = webhookData;

      if (object !== 'instagram') {
        return { processed: false, reason: 'Not an Instagram webhook' };
      }

      const results = [];

      for (const entryItem of entry) {
        const { id: pageId, messaging } = entryItem;

        if (!messaging) continue;

        for (const messagingEvent of messaging) {
          const { sender, recipient, timestamp, message } = messagingEvent;

          // Process the incoming message
          const processedMessage = {
            page_id: pageId,
            sender_id: sender.id,
            recipient_id: recipient.id,
            timestamp: new Date(timestamp),
            message_text: message?.text || null,
            attachments: message?.attachments || [],
            is_echo: messagingEvent.message?.is_echo || false
          };

          // Here you would typically:
          // 1. Store the message in your database
          // 2. Check for automated response triggers
          // 3. Send automated responses if configured
          // 4. Notify your application of new messages

          results.push({
            processed: true,
            message_data: processedMessage
          });
        }
      }

      return {
        processed: true,
        messages_processed: results.length,
        results
      };
    } catch (error) {
      console.error('Handle incoming message error:', error);
      throw new Error('Failed to handle incoming message: ' + error.message);
    }
  }

  /**
   * Get specific message details
   */
  async getMessage(userId, messageId) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      const hostUrl = user.authType === 'business_login' ? this.baseUrl : this.facebookBaseUrl;
      const response = await axios.get(
        `${hostUrl}/${this.apiVersion}/${messageId}`,
        {
          params: {
            fields: 'id,created_time,from,to,message,attachments,sticker,is_deleted',
            access_token: accessToken
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Get message error:', error.response?.data || error.message);
      throw new Error('Failed to get message: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  /**
   * Update message (Note: Instagram API doesn't support editing messages, but we can mark status)
   */
  async updateMessageStatus(userId, messageId, status) {
    try {
      // Instagram doesn't support editing messages after sending
      // This is a placeholder for future functionality or database status updates
      console.warn('Instagram API does not support updating message content after sending');
      
      return {
        success: false,
        reason: 'Instagram API does not support updating message content',
        message_id: messageId,
        requested_status: status,
        note: 'You can only mark conversations as read/unread, not individual messages'
      };
    } catch (error) {
      console.error('Update message status error:', error);
      throw new Error('Failed to update message status: ' + error.message);
    }
  }

  /**
   * Delete message (Note: Instagram API has limited delete support)
   */
  async deleteMessage(userId, messageId) {
    try {
      // Instagram API has very limited support for deleting messages
      // Only certain message types can be "unsent" and only within a short timeframe
      console.warn('Instagram API has limited support for deleting messages');
      
      return {
        success: false,
        reason: 'Instagram API has limited support for deleting messages',
        message_id: messageId,
        note: 'Messages can only be deleted by the original sender in the Instagram app within a short timeframe'
      };
    } catch (error) {
      console.error('Delete message error:', error);
      throw new Error('Failed to delete message: ' + error.message);
    }
  }

  /**
   * Archive conversation
   */
  async archiveConversation(userId, conversationId) {
    try {
      const user = await instagramAuthService.getUserAuth(userId);
      const accessToken = user.pageAccessToken || user.instagramUserAccessToken;

      // Instagram API doesn't have direct archive endpoint
      // This would typically be handled at the application level
      console.warn('Instagram API does not have direct conversation archiving');
      
      return {
        success: false,
        reason: 'Instagram API does not support conversation archiving',
        conversation_id: conversationId,
        note: 'Conversation archiving should be handled at the application database level'
      };
    } catch (error) {
      console.error('Archive conversation error:', error);
      throw new Error('Failed to archive conversation: ' + error.message);
    }
  }

  /**
   * Search messages in conversations
   */
  async searchMessages(userId, query, options = {}) {
    try {
      const { 
        limit = 25,
        conversation_id = null,
        date_from = null,
        date_to = null
      } = options;

      // Instagram API doesn't provide direct message search
      // This would need to be implemented by fetching conversations and filtering
      const conversations = await this.getConversations(userId, { limit: 100 });
      const searchResults = [];

      for (const conversation of conversations.conversations) {
        if (conversation_id && conversation.id !== conversation_id) continue;

        const messages = await this.getConversationMessages(userId, conversation.id, { limit: 100 });
        
        const matchingMessages = messages.messages.filter(message => {
          const messageText = message.message?.toLowerCase() || '';
          const queryLower = query.toLowerCase();
          
          let matchesText = messageText.includes(queryLower);
          let matchesDate = true;
          
          if (date_from) {
            const messageDate = new Date(message.created_time);
            matchesDate = matchesDate && messageDate >= new Date(date_from);
          }
          
          if (date_to) {
            const messageDate = new Date(message.created_time);
            matchesDate = matchesDate && messageDate <= new Date(date_to);
          }
          
          return matchesText && matchesDate;
        });

        searchResults.push(...matchingMessages.map(msg => ({
          ...msg,
          conversation_id: conversation.id
        })));

        if (searchResults.length >= limit) break;
      }

      return {
        query,
        results: searchResults.slice(0, limit),
        total_found: searchResults.length
      };
    } catch (error) {
      console.error('Search messages error:', error);
      throw new Error('Failed to search messages: ' + error.message);
    }
  }

  /**
   * Get message analytics for specific conversation
   */
  async getConversationAnalytics(userId, conversationId, options = {}) {
    try {
      const { 
        period = 'day',
        since = null,
        until = null
      } = options;

      // Get conversation messages
      const messages = await this.getConversationMessages(userId, conversationId, { limit: 1000 });
      
      // Calculate analytics
      const analytics = {
        conversation_id: conversationId,
        total_messages: messages.messages.length,
        sent_by_business: 0,
        sent_by_user: 0,
        media_messages: 0,
        text_messages: 0,
        response_time_avg: 0,
        first_message_date: null,
        last_message_date: null,
        busiest_hour: null,
        message_frequency: {}
      };

      if (messages.messages.length > 0) {
        // Process each message
        let businessResponseTimes = [];
        let lastUserMessageTime = null;

        messages.messages.forEach(message => {
          // Count message types
          if (message.from?.id === userId) {
            analytics.sent_by_business++;
            
            // Calculate response time
            if (lastUserMessageTime) {
              const responseTime = new Date(message.created_time) - new Date(lastUserMessageTime);
              businessResponseTimes.push(responseTime);
            }
          } else {
            analytics.sent_by_user++;
            lastUserMessageTime = message.created_time;
          }

          // Count content types
          if (message.attachments && message.attachments.length > 0) {
            analytics.media_messages++;
          } else {
            analytics.text_messages++;
          }

          // Track dates
          const messageDate = new Date(message.created_time);
          if (!analytics.first_message_date || messageDate < new Date(analytics.first_message_date)) {
            analytics.first_message_date = message.created_time;
          }
          if (!analytics.last_message_date || messageDate > new Date(analytics.last_message_date)) {
            analytics.last_message_date = message.created_time;
          }

          // Track hourly frequency
          const hour = messageDate.getHours();
          analytics.message_frequency[hour] = (analytics.message_frequency[hour] || 0) + 1;
        });

        // Calculate average response time
        if (businessResponseTimes.length > 0) {
          const avgResponseTime = businessResponseTimes.reduce((a, b) => a + b, 0) / businessResponseTimes.length;
          analytics.response_time_avg = Math.round(avgResponseTime / 1000 / 60); // Convert to minutes
        }

        // Find busiest hour
        analytics.busiest_hour = Object.keys(analytics.message_frequency).reduce((a, b) => 
          analytics.message_frequency[a] > analytics.message_frequency[b] ? a : b
        );
      }

      return analytics;
    } catch (error) {
      console.error('Get conversation analytics error:', error);
      throw new Error('Failed to get conversation analytics: ' + error.message);
    }
  }

  /**
   * Bulk mark conversations as read
   */
  async bulkMarkConversationsRead(userId, conversationIds) {
    try {
      const results = [];
      const errors = [];

      for (const conversationId of conversationIds) {
        try {
          await this.markConversationAsRead(userId, conversationId);
          results.push({
            conversation_id: conversationId,
            success: true
          });
        } catch (error) {
          errors.push({
            conversation_id: conversationId,
            error: error.message
          });
        }

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      return {
        total_conversations: conversationIds.length,
        successful: results.length,
        failed: errors.length,
        results,
        errors
      };
    } catch (error) {
      console.error('Bulk mark conversations read error:', error);
      throw new Error('Failed to bulk mark conversations as read: ' + error.message);
    }
  }
}

export const instagramMessagingService = new InstagramMessagingService();
export default instagramMessagingService;
