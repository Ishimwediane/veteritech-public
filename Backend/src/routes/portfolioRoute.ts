import { Router } from 'express';
import { uploadCV, getPortfolioWithDetails } from '../controllers/portfolioController';
import { authenticated } from '../middleware/authMiddleware';
import { uploadCV as uploadCVMiddleware } from '../middleware/upload';

const router = Router();

// CV upload (for veterinarians)
router.post('/vet/upload-cv', authenticated, uploadCVMiddleware.single('cv'), uploadCV);
router.get('/vet/portfolio', authenticated, getPortfolioWithDetails);

export default router; 