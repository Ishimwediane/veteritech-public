import express from 'express';
import { uploadCVWithAI } from '../controllers/cv.controller';
import { authenticated } from '../middleware/authMiddleware';
import { uploadCV as uploadCVMiddleware } from '../middleware/upload';


const router = express.Router();

router.post('/upload-ai', authenticated, uploadCVMiddleware.single('cv'), uploadCVWithAI);

export default router;
