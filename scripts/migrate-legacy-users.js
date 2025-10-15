#!/usr/bin/env node

/**
 * Migration script to move data from legacy collections to production-grade collections
 * This handles the transition from old facebookusers/instagramusers to new schema
 */

import mongoose from 'mongoose';
import { User, FacebookAccount, InstagramAccount } from '../src/shared/models/index.js';
import { encryptionService } from '../src/shared/services/encryptionService.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/revengers';

async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
}

async function migrateLegacyUsers() {
  console.log('🔄 Starting migration of legacy users...');
  
  try {
    // Get legacy Facebook users
    const legacyFacebookUsers = await mongoose.connection.db.collection('facebookusers').find({}).toArray();
    console.log(`📊 Found ${legacyFacebookUsers.length} legacy Facebook users`);
    
    // Get legacy Instagram users
    const legacyInstagramUsers = await mongoose.connection.db.collection('instagramusers').find({}).toArray();
    console.log(`📊 Found ${legacyInstagramUsers.length} legacy Instagram users`);
    
    // Create a map to track users and their social accounts
    const userMap = new Map();
    
    // Process Facebook users
    for (const legacyUser of legacyFacebookUsers) {
      console.log(`🔄 Processing Facebook user: ${legacyUser.userId || legacyUser.id}`);
      
      // Create or get main user
      let mainUser = userMap.get(legacyUser.userId || legacyUser.id);
      if (!mainUser) {
        mainUser = await createMainUser({
          userId: legacyUser.userId || legacyUser.id,
          name: legacyUser.userName || legacyUser.name || 'Legacy User',
          email: legacyUser.email || `${legacyUser.userId || legacyUser.id}@legacy.com`,
          role: 'solo_brand_owner' // Default role for legacy users
        });
        userMap.set(legacyUser.userId || legacyUser.id, mainUser);
      }
      
      // Create Facebook account
      await createFacebookAccount(mainUser.userId, legacyUser);
    }
    
    // Process Instagram users
    for (const legacyUser of legacyInstagramUsers) {
      console.log(`🔄 Processing Instagram user: ${legacyUser.userId || legacyUser.id}`);
      
      // Create or get main user
      let mainUser = userMap.get(legacyUser.userId || legacyUser.id);
      if (!mainUser) {
        mainUser = await createMainUser({
          userId: legacyUser.userId || legacyUser.id,
          name: legacyUser.userName || legacyUser.name || 'Legacy User',
          email: legacyUser.email || `${legacyUser.userId || legacyUser.id}@legacy.com`,
          role: 'solo_brand_owner' // Default role for legacy users
        });
        userMap.set(legacyUser.userId || legacyUser.id, mainUser);
      }
      
      // Create Instagram account
      await createInstagramAccount(mainUser.userId, legacyUser);
    }
    
    console.log('✅ Migration completed successfully!');
    console.log(`📊 Created ${userMap.size} main users`);
    
  } catch (error) {
    console.error('❌ Migration error:', error);
    throw error;
  }
}

async function createMainUser(userData) {
  try {
    // Check if user already exists
    let user = await User.findOne({ userId: userData.userId });
    
    if (!user) {
      // Create new user
      user = new User({
        userId: userData.userId,
        email: userData.email,
        profile: {
          firstName: userData.name.split(' ')[0] || 'Legacy',
          lastName: userData.name.split(' ').slice(1).join(' ') || 'User'
        },
        roles: [userData.role],
        status: 'active',
        authMethod: 'oauth_facebook',
        preferences: {
          language: 'en',
          timezone: 'UTC',
          notifications: {
            email: true,
            push: true
          }
        },
        security: {
          apiKey: generateApiKey()
        }
      });
      
      await user.save();
      console.log(`✅ Created main user: ${userData.userId}`);
    } else {
      console.log(`ℹ️  User already exists: ${userData.userId}`);
    }
    
    return user;
  } catch (error) {
    console.error(`❌ Error creating main user ${userData.userId}:`, error);
    throw error;
  }
}

async function createFacebookAccount(userId, legacyUser) {
  try {
    // Check if Facebook account already exists
    const existingAccount = await FacebookAccount.findOne({ 
      userId: userId,
      pageId: legacyUser.pageId || legacyUser.id
    });
    
    if (!existingAccount) {
      // Encrypt tokens
      const encryptedTokens = encryptionService.encrypt(legacyUser.longLivedToken || legacyUser.access_token || '');
      
      const facebookAccount = new FacebookAccount({
        userId: userId,
        pageId: legacyUser.pageId || legacyUser.id,
        pageInfo: {
          name: legacyUser.pageName || legacyUser.name || 'Legacy Page',
          category: legacyUser.category || 'Business'
        },
        permissions: legacyUser.permissions || ['pages_manage_posts'],
        tokenInfo: {
          longLivedToken: encryptedTokens.encryptedData,
          pageAccessToken: encryptedTokens.encryptedData,
          encryptionIV: encryptedTokens.iv
        },
        status: 'active'
      });
      
      await facebookAccount.save();
      console.log(`✅ Created Facebook account for user: ${userId}`);
    } else {
      console.log(`ℹ️  Facebook account already exists for user: ${userId}`);
    }
  } catch (error) {
    console.error(`❌ Error creating Facebook account for user ${userId}:`, error);
    throw error;
  }
}

async function createInstagramAccount(userId, legacyUser) {
  try {
    // Check if Instagram account already exists
    const existingAccount = await InstagramAccount.findOne({ 
      userId: userId,
      instagramBusinessId: legacyUser.instagramBusinessId || legacyUser.id
    });
    
    if (!existingAccount) {
      // Encrypt tokens
      const encryptedTokens = encryptionService.encrypt(legacyUser.longLivedToken || legacyUser.access_token || '');
      
      const instagramAccount = new InstagramAccount({
        userId: userId,
        instagramBusinessId: legacyUser.instagramBusinessId || legacyUser.id,
        facebookPageId: legacyUser.pageId || legacyUser.facebookPageId,
        username: legacyUser.username || 'legacy_user',
        authType: legacyUser.authType || 'facebook_login',
        tokenInfo: {
          longLivedToken: encryptedTokens.encryptedData,
          pageAccessToken: encryptedTokens.encryptedData,
          instagramUserAccessToken: encryptedTokens.encryptedData,
          encryptionIV: encryptedTokens.iv
        },
        status: 'active'
      });
      
      await instagramAccount.save();
      console.log(`✅ Created Instagram account for user: ${userId}`);
    } else {
      console.log(`ℹ️  Instagram account already exists for user: ${userId}`);
    }
  } catch (error) {
    console.error(`❌ Error creating Instagram account for user ${userId}:`, error);
    throw error;
  }
}

function generateApiKey() {
  return 'rev_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

async function main() {
  try {
    await connectDB();
    await migrateLegacyUsers();
    console.log('🎉 Migration completed successfully!');
  } catch (error) {
    console.error('💥 Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
  }
}

// Run migration
main();
