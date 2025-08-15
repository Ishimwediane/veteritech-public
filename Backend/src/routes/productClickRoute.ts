// routes/productClickRoutes.ts
import express from 'express';
import { recordProductClick, getTopClickedProducts } from '../controllers/productClickController';

const router = express.Router();

router.post('/products/:id/click', recordProductClick);
router.get('/products/top-clicked', getTopClickedProducts);

export default router;
