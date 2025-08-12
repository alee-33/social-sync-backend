import express from 'express';
import authRoutes from './auth.js';
import postsRoutes from './posts.js';
import commentsRoutes from './comments.js';
import usersRoutes from './users.js';

const router = express.Router();

// Mount sub-routes
router.use('/', authRoutes);
router.use('/posts', postsRoutes);
router.use('/comments', commentsRoutes);
router.use('/users', usersRoutes);

// Health check for Facebook module
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Facebook module is healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

export default router;
