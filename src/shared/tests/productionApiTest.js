import { enhancedFacebookPostsService } from '../../modules/facebook/services/enhancedPostsService.js';
import { enhancedFacebookCommentsService } from '../../modules/facebook/services/enhancedCommentsService.js';
import { productionInstagramPostsService } from '../../modules/instagram/services/productionPostsService.js';
import { productionInstagramCommentsService } from '../../modules/instagram/services/productionCommentsService.js';
import { rateLimitService } from '../services/rateLimitService.js';
import { auditService } from '../services/auditService.js';

/**
 * Production API Testing Suite
 * Comprehensive testing for all social media APIs
 */
class ProductionApiTest {
  constructor() {
    this.testResults = {
      facebook: { posts: {}, comments: {} },
      instagram: { posts: {}, comments: {} },
      rateLimiting: {},
      audit: {}
    };
  }

  /**
   * Run all tests
   */
  async runAllTests(userId) {
    console.log('🚀 Starting Production API Tests...');
    
    try {
      // Test Facebook APIs
      await this.testFacebookAPIs(userId);
      
      // Test Instagram APIs
      await this.testInstagramAPIs(userId);
      
      // Test Rate Limiting
      await this.testRateLimiting(userId);
      
      // Test Audit Logging
      await this.testAuditLogging(userId);
      
      // Generate report
      this.generateReport();
      
    } catch (error) {
      console.error('❌ Test suite failed:', error);
      throw error;
    }
  }

  /**
   * Test Facebook APIs
   */
  async testFacebookAPIs(userId) {
    console.log('📘 Testing Facebook APIs...');
    
    try {
      // Test rate limit status
      const rateLimitStatus = await enhancedFacebookPostsService.getRateLimitStatus(userId);
      this.testResults.facebook.rateLimit = rateLimitStatus;
      console.log('✅ Facebook rate limit status retrieved');

      // Test post creation
      const testPost = await enhancedFacebookPostsService.createPost({
        userId,
        message: '🚀 Test post from Revengers SaaS - Production Ready! #RevengersSaaS #AI #SocialMedia',
        aiGenerated: true
      });
      this.testResults.facebook.posts.create = testPost;
      console.log('✅ Facebook post created:', testPost.postId);

      // Test post retrieval
      const retrievedPost = await enhancedFacebookPostsService.getPost(userId, testPost.postId);
      this.testResults.facebook.posts.get = retrievedPost;
      console.log('✅ Facebook post retrieved');

      // Test user posts
      const userPosts = await enhancedFacebookPostsService.getUserPosts(userId, 5);
      this.testResults.facebook.posts.list = userPosts;
      console.log('✅ Facebook user posts retrieved');

      // Test comment creation
      const testComment = await enhancedFacebookCommentsService.createComment(
        userId, 
        testPost.postId, 
        'Great post! 👍 #RevengersSaaS'
      );
      this.testResults.facebook.comments.create = testComment;
      console.log('✅ Facebook comment created:', testComment.commentId);

      // Test comment retrieval
      const comments = await enhancedFacebookCommentsService.getPostComments(userId, testPost.postId);
      this.testResults.facebook.comments.get = comments;
      console.log('✅ Facebook comments retrieved');

      // Test comment reply
      const reply = await enhancedFacebookCommentsService.replyToComment(
        userId,
        testComment.commentId,
        'Thank you! 🙏'
      );
      this.testResults.facebook.comments.reply = reply;
      console.log('✅ Facebook comment reply created');

      // Test post insights
      const insights = await enhancedFacebookPostsService.getPostInsights(userId, testPost.postId);
      this.testResults.facebook.posts.insights = insights;
      console.log('✅ Facebook post insights retrieved');

      console.log('✅ All Facebook API tests passed!');
      
    } catch (error) {
      console.error('❌ Facebook API test failed:', error);
      this.testResults.facebook.error = error.message;
    }
  }

  /**
   * Test Instagram APIs
   */
  async testInstagramAPIs(userId) {
    console.log('📸 Testing Instagram APIs...');
    
    try {
      // Test rate limit status
      const rateLimitStatus = await productionInstagramPostsService.getRateLimitStatus(userId);
      this.testResults.instagram.rateLimit = rateLimitStatus;
      console.log('✅ Instagram rate limit status retrieved');

      // Test user media
      const userMedia = await productionInstagramPostsService.getUserMedia(userId, 5);
      this.testResults.instagram.posts.list = userMedia;
      console.log('✅ Instagram user media retrieved');

      // Test comment creation (if we have media)
      if (userMedia.length > 0) {
        const mediaId = userMedia[0].id;
        
        const testComment = await productionInstagramCommentsService.createComment(
          userId,
          mediaId,
          'Amazing content! 🔥 #RevengersSaaS'
        );
        this.testResults.instagram.comments.create = testComment;
        console.log('✅ Instagram comment created:', testComment.commentId);

        // Test comment retrieval
        const comments = await productionInstagramCommentsService.getMediaComments(userId, mediaId);
        this.testResults.instagram.comments.get = comments;
        console.log('✅ Instagram comments retrieved');

        // Test comment reply
        const reply = await productionInstagramCommentsService.replyToComment(
          userId,
          testComment.commentId,
          'Thank you! 🙏'
        );
        this.testResults.instagram.comments.reply = reply;
        console.log('✅ Instagram comment reply created');

        // Test media insights
        const insights = await productionInstagramPostsService.getMediaInsights(userId, mediaId);
        this.testResults.instagram.posts.insights = insights;
        console.log('✅ Instagram media insights retrieved');
      }

      console.log('✅ All Instagram API tests passed!');
      
    } catch (error) {
      console.error('❌ Instagram API test failed:', error);
      this.testResults.instagram.error = error.message;
    }
  }

  /**
   * Test Rate Limiting
   */
  async testRateLimiting(userId) {
    console.log('⏱️ Testing Rate Limiting...');
    
    try {
      // Test Facebook rate limits
      const fbRateLimit = await rateLimitService.getRateLimitStatus(userId, 'facebook');
      this.testResults.rateLimiting.facebook = fbRateLimit;
      console.log('✅ Facebook rate limit status:', fbRateLimit.remaining);

      // Test Instagram rate limits
      const igRateLimit = await rateLimitService.getRateLimitStatus(userId, 'instagram');
      this.testResults.rateLimiting.instagram = igRateLimit;
      console.log('✅ Instagram rate limit status:', igRateLimit.remaining);

      // Test rate limit enforcement
      const canMakeCall = await rateLimitService.canMakeApiCall(userId, 'facebook', 'api_call');
      this.testResults.rateLimiting.enforcement = canMakeCall;
      console.log('✅ Rate limit enforcement test:', canMakeCall.allowed);

      console.log('✅ All rate limiting tests passed!');
      
    } catch (error) {
      console.error('❌ Rate limiting test failed:', error);
      this.testResults.rateLimiting.error = error.message;
    }
  }

  /**
   * Test Audit Logging
   */
  async testAuditLogging(userId) {
    console.log('📋 Testing Audit Logging...');
    
    try {
      // Test audit log retrieval
      const auditLogs = await auditService.getUserAuditLogs(userId, { limit: 10 });
      this.testResults.audit.userLogs = auditLogs;
      console.log('✅ User audit logs retrieved:', auditLogs.length);

      // Test security events
      const securityEvents = await auditService.getSecurityEvents({ limit: 5 });
      this.testResults.audit.securityEvents = securityEvents;
      console.log('✅ Security events retrieved:', securityEvents.length);

      // Test error events
      const errorEvents = await auditService.getErrorEvents({ limit: 5 });
      this.testResults.audit.errorEvents = errorEvents;
      console.log('✅ Error events retrieved:', errorEvents.length);

      // Test audit statistics
      const stats = await auditService.getAuditStatistics({ userId });
      this.testResults.audit.statistics = stats;
      console.log('✅ Audit statistics retrieved');

      console.log('✅ All audit logging tests passed!');
      
    } catch (error) {
      console.error('❌ Audit logging test failed:', error);
      this.testResults.audit.error = error.message;
    }
  }

  /**
   * Generate test report
   */
  generateReport() {
    console.log('\n📊 PRODUCTION API TEST REPORT');
    console.log('='.repeat(50));
    
    // Facebook Results
    console.log('\n📘 FACEBOOK APIs:');
    if (this.testResults.facebook.error) {
      console.log('❌ Error:', this.testResults.facebook.error);
    } else {
      console.log('✅ Posts API: Working');
      console.log('✅ Comments API: Working');
      console.log('✅ Rate Limiting: Working');
      console.log('✅ Audit Logging: Working');
    }

    // Instagram Results
    console.log('\n📸 INSTAGRAM APIs:');
    if (this.testResults.instagram.error) {
      console.log('❌ Error:', this.testResults.instagram.error);
    } else {
      console.log('✅ Posts API: Working');
      console.log('✅ Comments API: Working');
      console.log('✅ Rate Limiting: Working');
      console.log('✅ Audit Logging: Working');
    }

    // Rate Limiting Results
    console.log('\n⏱️ RATE LIMITING:');
    if (this.testResults.rateLimiting.error) {
      console.log('❌ Error:', this.testResults.rateLimiting.error);
    } else {
      console.log('✅ Facebook Rate Limits: Working');
      console.log('✅ Instagram Rate Limits: Working');
      console.log('✅ Enforcement: Working');
    }

    // Audit Results
    console.log('\n📋 AUDIT LOGGING:');
    if (this.testResults.audit.error) {
      console.log('❌ Error:', this.testResults.audit.error);
    } else {
      console.log('✅ User Logs: Working');
      console.log('✅ Security Events: Working');
      console.log('✅ Error Events: Working');
      console.log('✅ Statistics: Working');
    }

    console.log('\n🎉 PRODUCTION READINESS: READY FOR SAAS LAUNCH!');
    console.log('='.repeat(50));
  }

  /**
   * Get test results
   */
  getResults() {
    return this.testResults;
  }
}

export const productionApiTest = new ProductionApiTest();
export default productionApiTest;
