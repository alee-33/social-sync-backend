import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import session from 'express-session';

// Import modular routes
import authRoutes from './shared/routes/simple-auth.js';
import facebookRoutes from './modules/facebook/routes/index.js';
import instagramRoutes from './modules/instagram/routes/index.js';
import shopifyRoutes from './modules/shopify/routes/index.js';
import shopifyAgentRoutes from './modules/shopify/routes/agentRoutes.js';
import simpleShopifyAuthRoutes from './modules/shopify/routes/simpleAuth.js';
import mediaUploadRoutes from './shared/routes/mediaUpload.js';
import agentRoutes from './agents/routes/agentRoutes.js';
import trueMultiAgentRoutes from './agents/routes/trueMultiAgentRoutes.js';
import smartHybridRoutes from './agents/routes/smartHybridRoutes.js';

// Import shared middleware
import { errorHandler, notFoundHandler } from './shared/middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Basic middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cors());
app.use(helmet({
  contentSecurityPolicy: false, // Disable CSP for development
}));
app.use(morgan('dev'));

// Session middleware for OAuth flows
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
})); 

// Serve static files from public with cache-busting for HTML files
app.use(express.static(path.join(__dirname, '../public'), {
  setHeaders: (res, path) => {
    if (path.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
  }
}));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Revengers Backend API is healthy',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    modules: ['facebook', 'instagram', 'shopify']
  });
});

// Privacy policy and terms (required by Facebook)
app.get('/privacy', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/privacy.html'));
});

app.get('/privacy-policy', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/privacy.html'));
});

app.get('/terms', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/terms.html'));
});

app.get('/terms-conditions', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/terms.html'));
});

app.get('/deletion/:id', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/deletion.html'));
});
  
// API routes
app.use('/api/auth', authRoutes);
app.use('/api/v1/facebook', facebookRoutes);
app.use('/api/v1/instagram', instagramRoutes);
app.use('/api/v1/shopify', shopifyRoutes);
app.use('/api/v1/shopify/agents', shopifyAgentRoutes);
app.use('/api/v1/shopify/simple', simpleShopifyAuthRoutes);
app.use('/api/v1/media', mediaUploadRoutes);
app.use('/api/v1/agents', agentRoutes);
app.use('/api/v1/agents', trueMultiAgentRoutes);
app.use('/api/v1/agents', smartHybridRoutes);

// Handle Instagram OAuth callback at root level (fallback)
app.get('/api/v1/instagram/callback', (req, res) => {
  // Redirect to the correct auth callback with all query parameters
  const queryString = new URLSearchParams(req.query).toString();
  res.redirect(`/api/v1/instagram/auth/callback?${queryString}`);
});

// Handle Shopify OAuth callback at root level (fallback)
app.get('/api/v1/shopify/callback', (req, res) => {
  // Redirect to the correct auth callback with all query parameters
  const queryString = new URLSearchParams(req.query).toString();
  res.redirect(`/api/v1/shopify/auth/callback?${queryString}`);
});

// 404 handler for undefined routes
app.use(notFoundHandler);

// Global error handling middleware
app.use(errorHandler);

export default app;
