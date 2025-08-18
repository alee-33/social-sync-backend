import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';

// Import modular routes
import facebookRoutes from './modules/facebook/routes/index.js';
import instagramRoutes from './modules/instagram/routes/index.js';

// Import shared middleware
import { errorHandler, notFoundHandler } from './shared/middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Basic middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cors());
app.use(helmet());
app.use(morgan('dev')); 

// Serve static files from public
app.use(express.static(path.join(__dirname, '../public')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Revengers Backend API is healthy',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    modules: ['facebook', 'instagram']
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
app.use('/api/v1/facebook', facebookRoutes);
app.use('/api/v1/instagram', instagramRoutes);

// Handle Facebook OAuth callback at root level (fallback)
app.get('/api/v1/instagram/callback', (req, res) => {
  // Redirect to the correct auth callback with all query parameters
  const queryString = new URLSearchParams(req.query).toString();
  res.redirect(`/api/v1/instagram/auth/callback?${queryString}`);
});
 
// Handle Facebook OAuth callback at root level (fallback)
app.get('/api/v1/instagram/callback', (req, res) => {
  // Redirect to the correct auth callback with all query parameters
  const queryString = new URLSearchParams(req.query).toString();
  res.redirect(`/api/v1/instagram/auth/callback?${queryString}`);
});

// 404 handler for undefined routes
app.use(notFoundHandler);

// Global error handling middleware
app.use(errorHandler);

export default app;
