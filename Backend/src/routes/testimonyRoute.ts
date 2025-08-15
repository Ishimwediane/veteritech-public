import { Router } from 'express';
import { createTestimony, editTestimony, getAllTestimonies, deleteTestimony } from '../controllers/testimonyController';
import { authenticated } from '../middleware/authMiddleware';

const router = Router();

router.post('/testimonies', authenticated, createTestimony);
router.put('/testimonies/:id', authenticated, editTestimony);
router.get('/testimonies', getAllTestimonies);
router.delete('/testimonies/:id', authenticated, deleteTestimony);

export default router; 