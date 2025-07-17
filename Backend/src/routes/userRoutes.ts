// routes/adminUserRoutes.ts
import { Router } from 'express';
import { getAllUsers, getUserById, updateUser, deleteUser, getAllVeterinarians } from '../controllers/userController';
import { authenticated } from '../middleware/authMiddleware';

const router = Router();

router.get('/users', getAllUsers);
router.get('/users/veterinarians', getAllVeterinarians);
router.get('/users/:id', getUserById);
router.put('/users/:id', authenticated, updateUser);
router.delete('/users/:id', authenticated, deleteUser);

export default router;
