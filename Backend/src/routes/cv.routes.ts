import express from 'express';
import { uploadCVWithAI } from '../controllers/cv.controller';
import { authenticated } from '../middleware/authMiddleware';
import { upload } from '../middleware/upload'; // your multer setup

const router = express.Router();

router.post('/upload-ai', authenticated, upload.single('file'), uploadCVWithAI);

export default router;
