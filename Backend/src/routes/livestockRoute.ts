import { Router } from 'express';
import { createLivestock, editLivestock, getAllLivestock, getLivestock, deleteLivestock } from '../controllers/livestockController';
import { authenticated } from '../middleware/authMiddleware';

const router = Router();

router.post('/livestock', authenticated, createLivestock);
router.put('/livestock/:id', authenticated, editLivestock);
router.get('/livestock', getAllLivestock);
router.get('/livestock/:id', getLivestock);
router.delete('/livestock/:id', authenticated, deleteLivestock);

export default router; 