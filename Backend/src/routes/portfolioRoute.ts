import { Router } from 'express';
import { uploadCV, getPortfolio, updatePortfolio, deletePortfolio, getVetPortfolio } from '../controllers/portfolioController';
import { authenticated } from '../middleware/authMiddleware';
import { uploadCV as uploadCVMiddleware } from '../middleware/upload';

const router = Router();

// CV upload and portfolio management (for veterinarians)
router.post('/vet/upload-cv', authenticated, uploadCVMiddleware.single('cv'), uploadCV);
router.get('/vet/portfolio', authenticated, getPortfolio);
router.put('/vet/portfolio', authenticated, updatePortfolio);
router.delete('/vet/portfolio', authenticated, deletePortfolio);

// Public portfolio view (for farmers to view vet portfolios)
router.get('/vet/portfolio/:userId', getVetPortfolio);

export default router; 