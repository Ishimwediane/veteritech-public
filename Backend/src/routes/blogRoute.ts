import express from 'express';
import * as blogController from '../controllers/blogController';
import { authenticated } from '../middleware/authMiddleware';
import { isAdmin } from '../middleware/isAdmin';
import { upload } from '../middleware/upload';

const router = express.Router();

router.get('/', blogController.getAllBlogs);
router.get('/:id', blogController.getBlogById);

// Admin only:
router.post('/', authenticated, isAdmin, upload.single('photo'), blogController.createBlog);
router.put('/:id', authenticated, isAdmin, upload.single('photo'), blogController.updateBlog);
router.delete('/:id', authenticated, isAdmin, blogController.deleteBlog);

export default router;