import { Router } from 'express';
import { createReport, editReport, getAllReports, getReport, deleteReport, getMyReports } from '../controllers/reportController';
import { authenticated } from '../middleware/authMiddleware';

const router = Router();

router.post('/reports', authenticated, createReport);
router.put('/reports/:id', authenticated, editReport);
router.get('/reports', authenticated, getAllReports);
router.get('/reports/:id', authenticated, getReport);
router.delete('/reports/:id', authenticated, deleteReport);
router.get('/reports/my', authenticated, getMyReports);

export default router; 