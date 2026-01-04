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
import {
  getStatus,
  connectGitHub,
  connectLeetCode,
  connectCodeforces,
  disconnectPlatform,
  syncGitHub,
  syncLeetCode,
  syncCodeforces,
  syncAll,
} from './controllers/integrations.controller';
import { requireAuth } from './middlewares/auth';
import { requireRole, requireRecruiter } from './middlewares/roleAuth';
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

// Platform Integration endpoints
router.get('/integrations/status', requireAuth, getStatus);
router.post('/integrations/github/connect', requireAuth, connectGitHub);
router.post('/integrations/github/sync', requireAuth, syncGitHub);
router.post('/integrations/leetcode/connect', requireAuth, connectLeetCode);
router.post('/integrations/leetcode/sync', requireAuth, syncLeetCode);
router.post('/integrations/codeforces/connect', requireAuth, connectCodeforces);
router.post('/integrations/codeforces/sync', requireAuth, syncCodeforces);
router.delete('/integrations/:platform/disconnect', requireAuth, disconnectPlatform);
router.post('/integrations/sync-all', requireAuth, syncAll);

// AI Scoring endpoints
import { computeScore, getRadarData, getRoleTemplates } from './controllers/scoring.controller';
router.post('/scoring/compute', requireAuth, computeScore);
router.get('/scoring/radar', requireAuth, getRadarData);
router.get('/scoring/role-templates', getRoleTemplates);

// Search endpoints (RECRUITER only)
import { searchCandidates, getSuggestions } from './controllers/search.controller';
router.post('/search/candidates', requireAuth, requireRecruiter, searchCandidates);
router.get('/search/suggestions', requireAuth, requireRecruiter, getSuggestions);

// CRM endpoints (RECRUITER only)
import { saveCandidate, unsaveCandidate, updateCandidate, getSavedCandidates, getCandidateDetails, getPipeline } from './controllers/crm.controller';
router.get('/crm/saved', requireAuth, requireRecruiter, getSavedCandidates);
router.post('/crm/saved/:profileId', requireAuth, requireRecruiter, saveCandidate);
router.put('/crm/saved/:profileId', requireAuth, requireRecruiter, updateCandidate);
router.delete('/crm/saved/:profileId', requireAuth, requireRecruiter, unsaveCandidate);
router.get('/crm/candidate/:profileId', requireAuth, requireRecruiter, getCandidateDetails);
router.get('/crm/pipeline', requireAuth, requireRecruiter, getPipeline);

// API info endpoint
router.get('/', (req, res) => {
  res.status(200).json({
    message: 'VbloC API is running',
    version: '0.3.0',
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
      },
      integrations: {
        status: 'GET /api/integrations/status',
        githubConnect: 'POST /api/integrations/github/connect',
        githubSync: 'POST /api/integrations/github/sync',
        leetcodeConnect: 'POST /api/integrations/leetcode/connect',
        leetcodeSync: 'POST /api/integrations/leetcode/sync',
        codeforcesConnect: 'POST /api/integrations/codeforces/connect',
        codeforcesSync: 'POST /api/integrations/codeforces/sync',
        disconnect: 'DELETE /api/integrations/:platform/disconnect',
        syncAll: 'POST /api/integrations/sync-all'
      },
      scoring: {
        compute: 'POST /api/scoring/compute',
        radar: 'GET /api/scoring/radar',
        roleTemplates: 'GET /api/scoring/role-templates'
      },
      search: {
        candidates: 'POST /api/search/candidates (RECRUITER only)',
        suggestions: 'GET /api/search/suggestions?type=skills|locations (RECRUITER only)'
      },
      crm: {
        saved: 'GET /api/crm/saved (RECRUITER only)',
        saveCandidate: 'POST /api/crm/saved/:profileId (RECRUITER only)',
        updateCandidate: 'PUT /api/crm/saved/:profileId (RECRUITER only)',
        unsaveCandidate: 'DELETE /api/crm/saved/:profileId (RECRUITER only)',
        candidateDetails: 'GET /api/crm/candidate/:profileId (RECRUITER only)',
        pipeline: 'GET /api/crm/pipeline (RECRUITER only)'
      }
    },
  });
});

export default router;