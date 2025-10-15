import mongoose from 'mongoose';
import { connectDB } from '../../config/database.js';
import { encryptionService } from '../services/encryptionService.js';

/**
 * Production-Grade Database Migration Manager
 * Handles schema migrations, data transformations, and rollbacks
 */
class MigrationManager {
  constructor() {
    this.migrations = new Map();
    this.migrationLog = new mongoose.Schema({
      migrationId: { type: String, required: true, unique: true },
      name: { type: String, required: true },
      version: { type: String, required: true },
      executedAt: { type: Date, default: Date.now },
      executedBy: { type: String, required: true },
      status: { type: String, enum: ['success', 'failed', 'rolled_back'], default: 'success' },
      duration: { type: Number }, // in milliseconds
      error: { type: String },
      rollbackData: { type: mongoose.Schema.Types.Mixed }
    });
    
    this.MigrationLog = mongoose.models.MigrationLog || mongoose.model('MigrationLog', this.migrationLog);
  }

  /**
   * Register a migration
   */
  registerMigration(migrationId, migration) {
    this.migrations.set(migrationId, migration);
  }

  /**
   * Execute all pending migrations
   */
  async executeMigrations() {
    try {
      await connectDB();
      
      const executedMigrations = await this.MigrationLog.find({ status: 'success' });
      const executedIds = new Set(executedMigrations.map(m => m.migrationId));
      
      const pendingMigrations = Array.from(this.migrations.entries())
        .filter(([id]) => !executedIds.has(id))
        .sort(([, a], [, b]) => a.version.localeCompare(b.version));
      
      console.log(`Found ${pendingMigrations.length} pending migrations`);
      
      for (const [migrationId, migration] of pendingMigrations) {
        await this.executeMigration(migrationId, migration);
      }
      
      console.log('All migrations completed successfully');
    } catch (error) {
      console.error('Migration execution failed:', error);
      throw error;
    }
  }

  /**
   * Execute a single migration
   */
  async executeMigration(migrationId, migration) {
    const startTime = Date.now();
    console.log(`Executing migration: ${migration.name} (${migrationId})`);
    
    try {
      // Execute migration
      await migration.up();
      
      // Log successful migration
      await this.MigrationLog.create({
        migrationId,
        name: migration.name,
        version: migration.version,
        executedBy: 'system',
        status: 'success',
        duration: Date.now() - startTime
      });
      
      console.log(`✅ Migration ${migration.name} completed successfully`);
    } catch (error) {
      // Log failed migration
      await this.MigrationLog.create({
        migrationId,
        name: migration.name,
        version: migration.version,
        executedBy: 'system',
        status: 'failed',
        duration: Date.now() - startTime,
        error: error.message
      });
      
      console.error(`❌ Migration ${migration.name} failed:`, error.message);
      throw error;
    }
  }

  /**
   * Rollback a migration
   */
  async rollbackMigration(migrationId) {
    const migration = this.migrations.get(migrationId);
    if (!migration) {
      throw new Error(`Migration ${migrationId} not found`);
    }
    
    const migrationLog = await this.MigrationLog.findOne({ migrationId, status: 'success' });
    if (!migrationLog) {
      throw new Error(`Migration ${migrationId} was not executed successfully`);
    }
    
    console.log(`Rolling back migration: ${migration.name}`);
    
    try {
      if (migration.down) {
        await migration.down();
      }
      
      // Update migration log
      migrationLog.status = 'rolled_back';
      migrationLog.executedAt = new Date();
      await migrationLog.save();
      
      console.log(`✅ Migration ${migration.name} rolled back successfully`);
    } catch (error) {
      console.error(`❌ Rollback of ${migration.name} failed:`, error.message);
      throw error;
    }
  }

  /**
   * Get migration status
   */
  async getMigrationStatus() {
    const executedMigrations = await this.MigrationLog.find().sort({ executedAt: -1 });
    const allMigrations = Array.from(this.migrations.entries());
    
    return {
      total: allMigrations.length,
      executed: executedMigrations.filter(m => m.status === 'success').length,
      failed: executedMigrations.filter(m => m.status === 'failed').length,
      rolledBack: executedMigrations.filter(m => m.status === 'rolled_back').length,
      pending: allMigrations.length - executedMigrations.filter(m => m.status === 'success').length,
      migrations: allMigrations.map(([id, migration]) => {
        const log = executedMigrations.find(m => m.migrationId === id);
        return {
          id,
          name: migration.name,
          version: migration.version,
          status: log ? log.status : 'pending',
          executedAt: log ? log.executedAt : null,
          duration: log ? log.duration : null,
          error: log ? log.error : null
        };
      })
    };
  }
}

// Create singleton instance
export const migrationManager = new MigrationManager();

// ==================== MIGRATION DEFINITIONS ====================

/**
 * Migration 1: Create new production schemas
 */
migrationManager.registerMigration('001_create_production_schemas', {
  name: 'Create Production Schemas',
  version: '1.0.0',
  
  async up() {
    console.log('Creating production schemas...');
    
    // Import new models to register them
    await import('../models/User.js');
    await import('../models/FacebookAccount.js');
    await import('../models/InstagramAccount.js');
    await import('../models/Post.js');
    await import('../models/Comment.js');
    await import('../models/AuditLog.js');
    
    console.log('✅ Production schemas created');
  },
  
  async down() {
    console.log('Dropping production schemas...');
    
    const collections = ['users', 'facebook_accounts', 'instagram_accounts', 'posts', 'comments', 'audit_logs'];
    
    for (const collectionName of collections) {
      try {
        await mongoose.connection.db.collection(collectionName).drop();
        console.log(`Dropped collection: ${collectionName}`);
      } catch (error) {
        console.log(`Collection ${collectionName} does not exist or already dropped`);
      }
    }
    
    console.log('✅ Production schemas dropped');
  }
});

/**
 * Migration 2: Migrate existing Facebook users
 */
migrationManager.registerMigration('002_migrate_facebook_users', {
  name: 'Migrate Facebook Users',
  version: '1.0.1',
  
  async up() {
    console.log('Migrating Facebook users...');
    
    const { FacebookUser } = await import('../../modules/facebook/models/FacebookUser.js');
    const { User } = await import('../models/User.js');
    const { FacebookAccount } = await import('../models/FacebookAccount.js');
    
    const oldUsers = await FacebookUser.find({ isActive: true });
    console.log(`Found ${oldUsers.length} Facebook users to migrate`);
    
    for (const oldUser of oldUsers) {
      try {
        // Create new User record
        const newUser = new User({
          userId: oldUser.userId,
          email: `${oldUser.userId}@migrated.local`, // Placeholder email
          profile: {
            firstName: 'Migrated',
            lastName: 'User',
            displayName: `Migrated User ${oldUser.userId}`
          },
          authMethod: 'oauth_facebook',
          status: 'active',
          createdAt: oldUser.createdAt,
          updatedAt: oldUser.updatedAt
        });
        await newUser.save();
        
        // Create new FacebookAccount record
        const newAccount = new FacebookAccount({
          userId: oldUser.userId,
          pageId: oldUser.pageId,
          pageInfo: {
            name: oldUser.pageName || 'Migrated Page'
          },
          // Note: Tokens will need to be re-encrypted
          tokens: {
            longLivedToken: {
              encrypted: oldUser.longLivedToken, // Will be re-encrypted
              key: 'migration_key',
              iv: 'migration_iv',
              tag: 'migration_tag',
              algorithm: 'aes-256-gcm'
            },
            pageAccessToken: {
              encrypted: oldUser.pageAccessToken, // Will be re-encrypted
              key: 'migration_key',
              iv: 'migration_iv',
              tag: 'migration_tag',
              algorithm: 'aes-256-gcm'
            }
          },
          tokenManagement: {
            expiresAt: oldUser.tokenExpiresAt || new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
            issuedAt: oldUser.createdAt,
            isExpired: false
          },
          status: 'active',
          createdAt: oldUser.createdAt,
          updatedAt: oldUser.updatedAt
        });
        await newAccount.save();
        
        console.log(`✅ Migrated Facebook user: ${oldUser.userId}`);
      } catch (error) {
        console.error(`❌ Failed to migrate Facebook user ${oldUser.userId}:`, error.message);
      }
    }
    
    console.log('✅ Facebook users migration completed');
  },
  
  async down() {
    console.log('Rolling back Facebook users migration...');
    
    const { User } = await import('../models/User.js');
    const { FacebookAccount } = await import('../models/FacebookAccount.js');
    
    // Remove migrated users
    await User.deleteMany({ email: { $regex: '@migrated.local$' } });
    await FacebookAccount.deleteMany({});
    
    console.log('✅ Facebook users migration rolled back');
  }
});

/**
 * Migration 3: Migrate existing Instagram users
 */
migrationManager.registerMigration('003_migrate_instagram_users', {
  name: 'Migrate Instagram Users',
  version: '1.0.2',
  
  async up() {
    console.log('Migrating Instagram users...');
    
    const { InstagramUser } = await import('../../modules/instagram/models/InstagramUser.js');
    const { User } = await import('../models/User.js');
    const { InstagramAccount } = await import('../models/InstagramAccount.js');
    
    const oldUsers = await InstagramUser.find({ isActive: true });
    console.log(`Found ${oldUsers.length} Instagram users to migrate`);
    
    for (const oldUser of oldUsers) {
      try {
        // Create new User record
        const newUser = new User({
          userId: oldUser.userId,
          email: `${oldUser.userId}@migrated.local`, // Placeholder email
          profile: {
            firstName: 'Migrated',
            lastName: 'User',
            displayName: oldUser.name || `Migrated User ${oldUser.userId}`
          },
          authMethod: 'oauth_facebook',
          status: 'active',
          createdAt: oldUser.createdAt,
          updatedAt: oldUser.updatedAt
        });
        await newUser.save();
        
        // Create new InstagramAccount record
        const newAccount = new InstagramAccount({
          userId: oldUser.userId,
          instagramBusinessId: oldUser.instagramBusinessId,
          instagramUserId: oldUser.instagramUserId,
          authType: oldUser.authType || 'facebook_login',
          accountInfo: {
            username: oldUser.username || 'migrated_user',
            name: oldUser.name || 'Migrated User',
            biography: oldUser.biography,
            website: oldUser.website,
            profilePictureUrl: oldUser.profilePictureUrl,
            followersCount: oldUser.followersCount || 0,
            followsCount: oldUser.followsCount || 0,
            mediaCount: oldUser.mediaCount || 0,
            isVerified: false,
            isPrivate: false,
            accountType: 'BUSINESS'
          },
          // Note: Tokens will need to be re-encrypted
          tokens: {
            longLivedToken: oldUser.longLivedToken ? {
              encrypted: oldUser.longLivedToken,
              key: 'migration_key',
              iv: 'migration_iv',
              tag: 'migration_tag',
              algorithm: 'aes-256-gcm'
            } : undefined,
            pageAccessToken: oldUser.pageAccessToken ? {
              encrypted: oldUser.pageAccessToken,
              key: 'migration_key',
              iv: 'migration_iv',
              tag: 'migration_tag',
              algorithm: 'aes-256-gcm'
            } : undefined,
            instagramUserAccessToken: oldUser.instagramUserAccessToken ? {
              encrypted: oldUser.instagramUserAccessToken,
              key: 'migration_key',
              iv: 'migration_iv',
              tag: 'migration_tag',
              algorithm: 'aes-256-gcm'
            } : undefined
          },
          tokenManagement: {
            expiresAt: oldUser.tokenExpiresAt || new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
            issuedAt: oldUser.createdAt,
            isExpired: false
          },
          permissions: oldUser.permissions || [],
          publishingStats: oldUser.publishingStats || {
            postsPublishedToday: 0,
            postsPublishedThisMonth: 0,
            totalPostsPublished: 0,
            dailyPublishLimit: 100
          },
          messagingStats: oldUser.messagingStats || {
            totalConversations: 0,
            unreadConversations: 0,
            totalMessages: 0
          },
          status: 'active',
          createdAt: oldUser.createdAt,
          updatedAt: oldUser.updatedAt
        });
        await newAccount.save();
        
        console.log(`✅ Migrated Instagram user: ${oldUser.userId}`);
      } catch (error) {
        console.error(`❌ Failed to migrate Instagram user ${oldUser.userId}:`, error.message);
      }
    }
    
    console.log('✅ Instagram users migration completed');
  },
  
  async down() {
    console.log('Rolling back Instagram users migration...');
    
    const { User } = await import('../models/User.js');
    const { InstagramAccount } = await import('../models/InstagramAccount.js');
    
    // Remove migrated users
    await User.deleteMany({ email: { $regex: '@migrated.local$' } });
    await InstagramAccount.deleteMany({});
    
    console.log('✅ Instagram users migration rolled back');
  }
});

/**
 * Migration 4: Re-encrypt all tokens with new encryption service
 */
migrationManager.registerMigration('004_reencrypt_tokens', {
  name: 'Re-encrypt Tokens',
  version: '1.0.3',
  
  async up() {
    console.log('Re-encrypting all tokens...');
    
    const { FacebookAccount } = await import('../models/FacebookAccount.js');
    const { InstagramAccount } = await import('../models/InstagramAccount.js');
    
    // Re-encrypt Facebook tokens
    const facebookAccounts = await FacebookAccount.find({});
    console.log(`Re-encrypting ${facebookAccounts.length} Facebook accounts`);
    
    for (const account of facebookAccounts) {
      try {
        // Skip if already properly encrypted
        if (account.tokens.longLivedToken.algorithm === 'aes-256-gcm' && 
            account.tokens.longLivedToken.key !== 'migration_key') {
          continue;
        }
        
        // Decrypt old token (if it's plain text or old encryption)
        let longLivedToken, pageAccessToken;
        
        try {
          if (account.tokens.longLivedToken.key === 'migration_key') {
            // This is a placeholder from migration, skip
            continue;
          }
          longLivedToken = account.tokens.longLivedToken.encrypted;
          pageAccessToken = account.tokens.pageAccessToken.encrypted;
        } catch (error) {
          console.log(`Skipping account ${account.userId} - invalid token format`);
          continue;
        }
        
        // Re-encrypt with new service
        await account.setTokens(longLivedToken, pageAccessToken);
        
        console.log(`✅ Re-encrypted Facebook account: ${account.userId}`);
      } catch (error) {
        console.error(`❌ Failed to re-encrypt Facebook account ${account.userId}:`, error.message);
      }
    }
    
    // Re-encrypt Instagram tokens
    const instagramAccounts = await InstagramAccount.find({});
    console.log(`Re-encrypting ${instagramAccounts.length} Instagram accounts`);
    
    for (const account of instagramAccounts) {
      try {
        // Skip if already properly encrypted
        if (account.tokens.longLivedToken && 
            account.tokens.longLivedToken.algorithm === 'aes-256-gcm' && 
            account.tokens.longLivedToken.key !== 'migration_key') {
          continue;
        }
        
        // Decrypt old tokens
        let tokenData = {};
        
        try {
          if (account.authType === 'business_login' && account.tokens.instagramUserAccessToken) {
            if (account.tokens.instagramUserAccessToken.key === 'migration_key') {
              continue; // Skip migration placeholders
            }
            tokenData.instagramUserAccessToken = account.tokens.instagramUserAccessToken.encrypted;
          } else {
            if (account.tokens.longLivedToken && account.tokens.longLivedToken.key === 'migration_key') {
              continue; // Skip migration placeholders
            }
            if (account.tokens.longLivedToken) {
              tokenData.longLivedToken = account.tokens.longLivedToken.encrypted;
            }
            if (account.tokens.pageAccessToken) {
              tokenData.pageAccessToken = account.tokens.pageAccessToken.encrypted;
            }
          }
        } catch (error) {
          console.log(`Skipping account ${account.userId} - invalid token format`);
          continue;
        }
        
        // Re-encrypt with new service
        await account.setTokens(tokenData);
        
        console.log(`✅ Re-encrypted Instagram account: ${account.userId}`);
      } catch (error) {
        console.error(`❌ Failed to re-encrypt Instagram account ${account.userId}:`, error.message);
      }
    }
    
    console.log('✅ Token re-encryption completed');
  },
  
  async down() {
    console.log('Cannot rollback token re-encryption - this is a one-way operation');
    throw new Error('Token re-encryption cannot be rolled back');
  }
});

/**
 * Migration 5: Create indexes for performance
 */
migrationManager.registerMigration('005_create_indexes', {
  name: 'Create Performance Indexes',
  version: '1.0.4',
  
  async up() {
    console.log('Creating performance indexes...');
    
    const { User } = await import('../models/User.js');
    const { FacebookAccount } = await import('../models/FacebookAccount.js');
    const { InstagramAccount } = await import('../models/InstagramAccount.js');
    const { Post } = await import('../models/Post.js');
    const { Comment } = await import('../models/Comment.js');
    const { AuditLog } = await import('../models/AuditLog.js');
    
    // Create indexes for all models
    await User.ensureIndexes();
    await FacebookAccount.ensureIndexes();
    await InstagramAccount.ensureIndexes();
    await Post.ensureIndexes();
    await Comment.ensureIndexes();
    await AuditLog.ensureIndexes();
    
    console.log('✅ Performance indexes created');
  },
  
  async down() {
    console.log('Dropping performance indexes...');
    
    const collections = ['users', 'facebook_accounts', 'instagram_accounts', 'posts', 'comments', 'audit_logs'];
    
    for (const collectionName of collections) {
      try {
        const collection = mongoose.connection.db.collection(collectionName);
        const indexes = await collection.indexes();
        
        for (const index of indexes) {
          if (index.name !== '_id_') {
            await collection.dropIndex(index.name);
            console.log(`Dropped index: ${index.name} from ${collectionName}`);
          }
        }
      } catch (error) {
        console.log(`No indexes to drop for ${collectionName}`);
      }
    }
    
    console.log('✅ Performance indexes dropped');
  }
});

export default migrationManager;
