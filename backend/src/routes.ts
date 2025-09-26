import { Router } from 'express';
import { health, version } from './controllers/health.controller';
import { postRegister, postLogin, getMe, postLogout } from './controllers/auth.controller';
import { 
  getMyProfile, 
  putMyProfile, 
  putMySkills, 
  putMyExperience, 
  putMyProjects, 
  putMyEducation, 
  getPublicProfile 
} from './controllers/profile.controller';
import { requireAuth } from './middlewares/auth';
import { rateLimit } from './middlewares/rateLimit';

const router = Router();

// Helper function to get IP address for rate limiting
const getIp = (req: any) => req.ip;

// Health and version endpoints
router.get('/health', health);
router.get('/version', version);

// Auth endpoints with rate limiting
router.post('/auth/register', rateLimit({
  keyFn: getIp,
  max: 10,
  windowMs: 600000 // 10 minutes
}), postRegister);

router.post('/auth/login', rateLimit({
  keyFn: getIp,
  max: 10,
  windowMs: 600000 // 10 minutes
}), postLogin);

router.get('/auth/me', requireAuth, getMe);
router.post('/auth/logout', requireAuth, postLogout);

// Profile endpoints
router.get('/profiles/me', requireAuth, getMyProfile);
router.put('/profiles/me', requireAuth, putMyProfile);
router.put('/profiles/me/skills', requireAuth, putMySkills);
router.put('/profiles/me/experience', requireAuth, putMyExperience);
router.put('/profiles/me/projects', requireAuth, putMyProjects);
router.put('/profiles/me/education', requireAuth, putMyEducation);
router.get('/profiles/:username', getPublicProfile);

// Placeholder mounts for future implementation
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
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me',
        logout: 'POST /api/auth/logout'
      },
      profiles: {
        me: 'GET /api/profiles/me',
        updateMe: 'PUT /api/profiles/me',
        updateSkills: 'PUT /api/profiles/me/skills',
        updateExperience: 'PUT /api/profiles/me/experience',
        updateProjects: 'PUT /api/profiles/me/projects',
        updateEducation: 'PUT /api/profiles/me/education',
        public: 'GET /api/profiles/:username'
      }
    },
  });
});

export default router;