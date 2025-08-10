// routes/adminUserRoutes.ts
import { Router } from 'express';
import { getAllUsers, getById, updateUser, deleteUser, getAllVeterinarians, reportUser, deactivateUser, getAllUsersIncludingInactive, activateUser, getAllUserReports, changePassword, createUserByAdmin } from '../controllers/userController';
import { authenticated } from '../middleware/authMiddleware';
import { uploadMultiple } from '../middleware/upload';
import { getWhatsappContactNumber } from '../controllers/userController';

const router = Router();

router.post('/admin/users', authenticated, createUserByAdmin);
router.get('/users', getAllUsers);
router.get('/users/veterinarians', getAllVeterinarians);
router.get('/users/:id', getById);
router.put('/users/:id', authenticated, updateUser);
router.delete('/users/:id', authenticated, deleteUser);
router.post('/users/:id/report', authenticated, uploadMultiple, reportUser);
router.post('/users/report', authenticated, uploadMultiple, reportUser);
router.patch('/users/:id/deactivate', authenticated, deactivateUser);
router.patch('/users/:id/activate', authenticated, activateUser);
router.post('/change-password', authenticated, changePassword);
router.get('/admin/users', authenticated, getAllUsersIncludingInactive);
router.get('/admin/userreports', authenticated, getAllUserReports);

router.get('/config/whatsapp-number', getWhatsappContactNumber);

export default router;
