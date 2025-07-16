import { Router } from 'express';
import { createJob, getAllJobs, updateJob, deleteJob } from '../controllers/jobController';
import { authenticated } from '../middleware/authMiddleware';

const router = Router();

router.post('/jobs', authenticated, createJob);
router.get('/jobs', getAllJobs);
router.put('/jobs/:id', authenticated, updateJob);
router.delete('/jobs/:id', authenticated, deleteJob);

export default router; 