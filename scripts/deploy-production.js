#!/usr/bin/env node

/**
 * Production Deployment Script
 * Ensures your SaaS is ready for launch
 */

import { migrationManager } from '../src/shared/migrations/migrationManager.js';
import { productionApiTest } from '../src/shared/tests/productionApiTest.js';
import { connectDB } from '../src/config/database.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function deployProduction() {
  console.log('🚀 REVENGERS SAAS - PRODUCTION DEPLOYMENT');
  console.log('='.repeat(50));
  
  try {
    // Step 1: Connect to database
    console.log('\n📊 Step 1: Connecting to database...');
    await connectDB();
    console.log('✅ Database connected successfully');

    // Step 2: Run migrations
    console.log('\n🔄 Step 2: Running database migrations...');
    await migrationManager.executeMigrations();
    console.log('✅ Database migrations completed');

    // Step 3: Check environment variables
    console.log('\n🔧 Step 3: Checking environment configuration...');
    checkEnvironmentVariables();
    console.log('✅ Environment configuration validated');

    // Step 4: Test APIs (if test user provided)
    if (process.env.TEST_USER_ID) {
      console.log('\n🧪 Step 4: Testing production APIs...');
      await productionApiTest.runAllTests(process.env.TEST_USER_ID);
      console.log('✅ API tests completed');
    } else {
      console.log('\n⚠️ Step 4: Skipping API tests (no TEST_USER_ID provided)');
    }

    // Step 5: Final checks
    console.log('\n🔍 Step 5: Final production checks...');
    await finalProductionChecks();
    console.log('✅ Production checks completed');

    console.log('\n🎉 DEPLOYMENT SUCCESSFUL!');
    console.log('Your Revengers SaaS is ready for production! 🚀');
    console.log('='.repeat(50));

  } catch (error) {
    console.error('\n❌ DEPLOYMENT FAILED:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Check your environment variables');
    console.log('2. Ensure MongoDB is running');
    console.log('3. Verify your Facebook/Instagram app credentials');
    console.log('4. Check your network connection');
    process.exit(1);
  }
}

function checkEnvironmentVariables() {
  const requiredVars = [
    'MONGODB_URI',
    'ENCRYPTION_MASTER_KEY',
    'SOCIAL_CLIENT_ID',
    'SOCIAL_CLIENT_SECRET',
    'INSTAGRAM_APP_ID',
    'INSTAGRAM_APP_SECRET',
    'OPENAI_API_KEY'
  ];

  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }

  // Check encryption key strength
  if (process.env.ENCRYPTION_MASTER_KEY && process.env.ENCRYPTION_MASTER_KEY.length < 32) {
    throw new Error('ENCRYPTION_MASTER_KEY must be at least 32 characters long');
  }

  console.log('✅ All required environment variables are set');
  console.log('✅ Encryption key is properly configured');
  console.log('✅ Social media app credentials are configured');
  console.log('✅ OpenAI API key is configured');
}

async function finalProductionChecks() {
  // Check database connection
  try {
    await connectDB();
    console.log('✅ Database connection is stable');
  } catch (error) {
    throw new Error('Database connection failed: ' + error.message);
  }

  // Check migration status
  const migrationStatus = await migrationManager.getMigrationStatus();
  if (migrationStatus.failed > 0) {
    throw new Error(`${migrationStatus.failed} migrations failed`);
  }
  console.log('✅ All migrations completed successfully');

  // Check environment
  if (process.env.NODE_ENV !== 'production') {
    console.log('⚠️ Warning: NODE_ENV is not set to "production"');
  } else {
    console.log('✅ Environment is set to production');
  }

  // Check port
  const port = process.env.PORT || 5000;
  console.log(`✅ Server will run on port ${port}`);

  // Check CORS
  if (!process.env.CORS_ORIGIN) {
    console.log('⚠️ Warning: CORS_ORIGIN not set - this may cause issues');
  } else {
    console.log('✅ CORS is configured');
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error.message);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Run deployment
deployProduction();
