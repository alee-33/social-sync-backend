#!/usr/bin/env node

/**
 * Migration Runner Script
 * Run this script to execute database migrations
 * 
 * Usage:
 *   node runMigrations.js                    # Run all pending migrations
 *   node runMigrations.js --status          # Show migration status
 *   node runMigrations.js --rollback <id>   # Rollback specific migration
 */

import { migrationManager } from './migrationManager.js';
import { connectDB } from '../../config/database.js';

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  
  try {
    await connectDB();
    console.log('Connected to database');
    
    switch (command) {
      case '--status':
        await showStatus();
        break;
        
      case '--rollback':
        const migrationId = args[1];
        if (!migrationId) {
          console.error('❌ Migration ID required for rollback');
          process.exit(1);
        }
        await rollbackMigration(migrationId);
        break;
        
      case '--help':
        showHelp();
        break;
        
      default:
        await runMigrations();
        break;
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

async function runMigrations() {
  console.log('🚀 Starting database migrations...');
  await migrationManager.executeMigrations();
  console.log('✅ All migrations completed successfully');
}

async function showStatus() {
  console.log('📊 Migration Status:');
  const status = await migrationManager.getMigrationStatus();
  
  console.log(`\nTotal Migrations: ${status.total}`);
  console.log(`Executed: ${status.executed}`);
  console.log(`Failed: ${status.failed}`);
  console.log(`Rolled Back: ${status.rolledBack}`);
  console.log(`Pending: ${status.pending}`);
  
  console.log('\n📋 Migration Details:');
  console.log('─'.repeat(80));
  console.log('ID'.padEnd(20) + 'Name'.padEnd(30) + 'Version'.padEnd(10) + 'Status'.padEnd(12) + 'Executed At');
  console.log('─'.repeat(80));
  
  for (const migration of status.migrations) {
    const executedAt = migration.executedAt ? 
      migration.executedAt.toISOString().split('T')[0] : 
      'N/A';
    
    console.log(
      migration.id.padEnd(20) +
      migration.name.padEnd(30) +
      migration.version.padEnd(10) +
      migration.status.padEnd(12) +
      executedAt
    );
  }
  
  console.log('─'.repeat(80));
}

async function rollbackMigration(migrationId) {
  console.log(`🔄 Rolling back migration: ${migrationId}`);
  await migrationManager.rollbackMigration(migrationId);
  console.log('✅ Migration rolled back successfully');
}

function showHelp() {
  console.log(`
🗄️  Database Migration Tool

Usage:
  node runMigrations.js                    Run all pending migrations
  node runMigrations.js --status          Show migration status
  node runMigrations.js --rollback <id>   Rollback specific migration
  node runMigrations.js --help            Show this help message

Examples:
  node runMigrations.js
  node runMigrations.js --status
  node runMigrations.js --rollback 001_create_production_schemas

Environment Variables:
  MONGODB_URI                             MongoDB connection string
  ENCRYPTION_MASTER_KEY                   Master encryption key for tokens
  NODE_ENV                                Environment (development/staging/production)
`);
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

// Run the main function
main();
