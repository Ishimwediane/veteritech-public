import express from 'express';
import { addToCart, getCart, removeFromCart, checkout } from '../controllers/cartController';

const router = express.Router();

router.post('/cart/add', addToCart);
router.get('/cart', getCart);
router.delete('/cart/:cartItemId', removeFromCart);
router.post('/cart/checkout', checkout);

export default router; 