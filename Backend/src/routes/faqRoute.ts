import { Router } from 'express';
import { createFAQ, editFAQ, getAllFAQs, deleteFAQ } from '../controllers/faqController';
import { authenticated } from '../middleware/authMiddleware';

const router = Router();

router.post('/faqs', authenticated, createFAQ);
router.put('/faqs/:id', authenticated, editFAQ);
router.get('/faqs', getAllFAQs);
router.delete('/faqs/:id', authenticated, deleteFAQ);

export default router; 