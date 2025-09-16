import { Router } from 'express';
import { health, version } from './controllers/health.controller';

const router = Router();

// Health and version endpoints
router.get('/health', health);
router.get('/version', version);

// Placeholder mounts for future implementation
// router.use('/auth', authRoutes); // TODO: Implement in Phase 2
// router.use('/users', userRoutes); // TODO: Implement in Phase 2
// router.use('/posts', postRoutes); // TODO: Implement in Phase 2
// router.use('/comments', commentRoutes); // TODO: Implement in Phase 2

// API info endpoint
router.get('/', (req, res) => {
  res.status(200).json({
    message: 'VbloC API is running',
    version: '0.1.0',
    endpoints: {
      health: '/api/health',
      version: '/api/version',
    },
  });
});

export default router;