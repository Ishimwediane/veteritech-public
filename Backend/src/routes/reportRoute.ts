import { Router } from 'express';
import { createReport, editReport, getAllReports, getReport, deleteReport, getMyReports, getReportsByJob, getMyJobReports } from '../controllers/reportController';
import { authenticated } from '../middleware/authMiddleware';
import { isAdmin } from '../middleware/isAdmin';

const router = Router();

router.post('/reports', authenticated, createReport);
router.put('/reports/:id', authenticated, editReport);
router.get('/reports', authenticated, isAdmin, getAllReports);
router.get('/reports/:id', authenticated, getReport);
router.delete('/reports/:id', authenticated, deleteReport);
router.get('/myreports', authenticated, getMyReports);
router.get('/reports/job/:jobId', authenticated, getReportsByJob);
router.get('/myjobreports', authenticated, getMyJobReports);

export default router; 