/**
 * Production-Grade Models Index
 * Centralized export of all database models
 */

// Core models - Import and re-export to avoid circular dependencies
import { User } from './User.js';
import { FacebookAccount } from './FacebookAccount.js';
import { InstagramAccount } from './InstagramAccount.js';
import { Post } from './Post.js';
import { Comment } from './Comment.js';
import { AuditLog } from './AuditLog.js';
import { ShopifyAccount } from './ShopifyAccount.js';
import { ShopifyOrder } from './ShopifyOrder.js';
import { ShopifyCustomerQuery } from './ShopifyCustomerQuery.js';

// Services
import { encryptionService } from '../services/encryptionService.js';
import { auditService } from '../services/auditService.js';

// Middleware
import { 
  auditMiddleware, 
  securityAuditMiddleware, 
  gdprAuditMiddleware 
} from '../middleware/auditMiddleware.js';

// Migration
import { migrationManager } from '../migrations/migrationManager.js';

// Re-export all models
export {
  User,
  FacebookAccount,
  InstagramAccount,
  Post,
  Comment,
  AuditLog,
  ShopifyAccount,
  ShopifyOrder,
  ShopifyCustomerQuery,
  encryptionService,
  auditService,
  auditMiddleware,
  securityAuditMiddleware,
  gdprAuditMiddleware,
  migrationManager
};

// Default exports for convenience
export default {
  User,
  FacebookAccount,
  InstagramAccount,
  Post,
  Comment,
  AuditLog,
  ShopifyAccount,
  ShopifyOrder,
  ShopifyCustomerQuery,
  encryptionService,
  auditService,
  auditMiddleware,
  securityAuditMiddleware,
  gdprAuditMiddleware,
  migrationManager
};
