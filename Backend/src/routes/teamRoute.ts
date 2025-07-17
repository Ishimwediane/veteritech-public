import { Router } from 'express';
import { createTeamMember, editTeamMember, getAllTeamMembers, deleteTeamMember } from '../controllers/teamController';
import { authenticated } from '../middleware/authMiddleware';

const router = Router();

router.post('/team', authenticated, createTeamMember);
router.put('/team/:id', authenticated, editTeamMember);
router.get('/team', getAllTeamMembers);
router.delete('/team/:id', authenticated, deleteTeamMember);

export default router; 