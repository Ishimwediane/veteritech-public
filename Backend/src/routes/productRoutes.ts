import express from 'express';
import * as productController from '../controllers/productController';
import { authenticated } from '../middleware/authMiddleware';
import { isAdmin } from '../middleware/isAdmin';
import { upload } from '../middleware/upload';

const router = express.Router();

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);

// Admin only:
router.post('/', authenticated, isAdmin, upload.single('photo'), productController.createProduct);
router.put('/:id', authenticated, isAdmin, upload.single('photo'), productController.updateProduct);
router.delete('/:id', authenticated, isAdmin, productController.deleteProduct);

export default router;


;
