import express from 'express';
import { addRating, getRatings } from '../controllers/productRatingController';

const router = express.Router();

router.post('/products/:productId/rate', addRating);
router.get('/products/:productId/ratings', getRatings);

export default router; 