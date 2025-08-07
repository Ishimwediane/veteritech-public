import { Router } from 'express';
import { uploadCV } from '../controllers/portfolioController';
import { authenticated } from '../middleware/authMiddleware';
import { uploadCV as uploadCVMiddleware } from '../middleware/upload';

const router = Router();

// CV upload (for veterinarians)
router.post('/vet/upload-cv', authenticated, uploadCVMiddleware.single('cv'), uploadCV);

export default router; 