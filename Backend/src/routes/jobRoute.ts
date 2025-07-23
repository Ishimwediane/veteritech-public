import { Router } from 'express';
import { createJob, getAllJobs, updateJob, deleteJob, updateJobStatus, saveJob, getMyJobs, getSavedJobsForUser } from '../controllers/jobController';
import { authenticated } from '../middleware/authMiddleware';

const router = Router();

router.post('/jobs', authenticated, createJob);
router.get('/jobs', getAllJobs);
router.get('/mysavedjobs', authenticated, getMyJobs);
router.get('/jobs/saved', authenticated, getSavedJobsForUser);
router.put('/jobs/:id', authenticated, updateJob);
router.delete('/jobs/:id', authenticated, deleteJob);
router.patch('/jobs/:id/status', authenticated, updateJobStatus);
router.post('/jobs/:id/save', authenticated, saveJob);

export default router; 