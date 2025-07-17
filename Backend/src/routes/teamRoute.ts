import { Router } from 'express';
import { createTeamMember, editTeamMember, getAllTeamMembers, deleteTeamMember } from '../controllers/teamController';
import { authenticated } from '../middleware/authMiddleware';
import { upload } from '../middleware/upload';

const router = Router();

router.post('/team', authenticated, upload.single('image'), createTeamMember);
router.put('/team/:id', authenticated, upload.single('image'), editTeamMember);
router.get('/team', getAllTeamMembers);
router.delete('/team/:id', authenticated, deleteTeamMember);

export default router; 