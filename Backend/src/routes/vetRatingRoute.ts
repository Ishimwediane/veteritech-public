import { Router } from 'express';
import { createVetRating, getVetRatings, getVetAverageRating } from '../controllers/vetRatingController';
import { authenticated } from '../middleware/authMiddleware';

const router = Router();

router.post('/vets/ratings', authenticated, createVetRating);
router.get('/vets/:vetId/ratings', getVetRatings);
router.get('/vets/:vetId/ratings/average', getVetAverageRating);

export default router; 