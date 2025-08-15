import { Router } from 'express';
import { 
  createJob, 
  getAllJobs, 
  updateJob, 
  deleteJob, 
  updateJobStatus, 
  saveJob, 
  getMyJobs, 
  getSavedJobsForUser, 
  unsaveJob, 
  getPendingJobs, 
  getCompletedJobs,
  assignVetToJob,
  getAvailableVets,
  getMyAssignedJobs,
  getAssignedJobs,
  getJobById,
  getAllJobsForAdmin
} from '../controllers/jobController';
import { authenticated } from '../middleware/authMiddleware';
import { isAdmin } from '../middleware/isAdmin';

const router = Router();

router.post('/jobs', authenticated, createJob);
router.get('/jobs', getAllJobs);
router.get('/jobs/:id', getJobById);
router.get('/admin/jobs', authenticated, isAdmin, getAllJobsForAdmin);

router.get('/mysavedjob', authenticated, getSavedJobsForUser);
router.get('/myjobs', authenticated, getMyJobs);
router.get('/myassignedjobs', authenticated, getMyAssignedJobs);
router.put('/jobs/:id', authenticated, updateJob);
router.delete('/jobs/:id', authenticated, deleteJob);
router.patch('/jobs/:id/status', authenticated, updateJobStatus);
router.post('/jobs/:id/assign-vet', authenticated, assignVetToJob);
router.get('/available-vets', authenticated, getAvailableVets);
router.post('/jobs/:id/save', authenticated, saveJob);
router.delete('/jobs/:id/save', authenticated, unsaveJob);
router.get('/pendingjobs', getPendingJobs);
router.get('/assignedjobs', getAssignedJobs);
router.get('/completedjobs', getCompletedJobs);

export default router; 