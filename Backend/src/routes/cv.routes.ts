// routes/cv.route.ts
import express from 'express';
import { 
  uploadCVWithAI, 
  updateCV, 
  deleteCV, 
  getCV,
  getUserCVs,
  getUserCV
} from '../controllers/cv.controller';
import { authenticated } from '../middleware/authMiddleware';
import { uploadCV as uploadCVMiddleware } from '../middleware/upload';

const router = express.Router();

// Route for uploading a new CV with AI parsing
router.post('/upload-ai', authenticated, uploadCVMiddleware.single('cv'), uploadCVWithAI);

// Route for getting a specific CV by ID (public)
router.get('/cv/:id', getCV);

// Route for getting the authenticated user's own CV
router.get('/my-cv', authenticated, getUserCVs);

// Route for getting a specific user's CV by user ID (public)
router.get('/user/:userId/cv', getUserCV);

// Route for the owner to edit their CV by ID
router.put('/cv/:id', authenticated, updateCV);

// Route for the owner to delete their CV by ID
router.delete('/cv/:id', authenticated, deleteCV);

export default router;