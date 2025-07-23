// routes/adminUserRoutes.ts
import { Router } from 'express';
import { getAllUsers, getById, updateUser, deleteUser, getAllVeterinarians, reportUser, deactivateUser, getAllUsersIncludingInactive, activateUser } from '../controllers/userController';
import { authenticated } from '../middleware/authMiddleware';

const router = Router();

router.get('/users', getAllUsers);
router.get('/users/veterinarians', getAllVeterinarians);
router.get('/users/:id', getById);
router.put('/users/:id', authenticated, updateUser);
router.delete('/users/:id', authenticated, deleteUser);
router.post('/users/:id/report', authenticated, reportUser);
router.post('/users/allreport', authenticated, reportUser);
router.patch('/users/:id/deactivate', authenticated, deactivateUser);
router.patch('/users/:id/activate', authenticated, activateUser);
router.get('/admin/users', authenticated, getAllUsersIncludingInactive);

export default router;
