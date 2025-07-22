// routes/adminUserRoutes.ts
import { Router } from 'express';
import { getAllUsers, getById, updateUser, deleteUser, getAllVeterinarians, reportUser } from '../controllers/userController';
import { authenticated } from '../middleware/authMiddleware';

const router = Router();

router.get('/users', getAllUsers);
router.get('/users/veterinarians', getAllVeterinarians);
router.get('/users/:id', getById);
router.put('/users/:id', authenticated, updateUser);
router.delete('/users/:id', authenticated, deleteUser);
router.post('/users/:id/report', authenticated, reportUser);

export default router;
