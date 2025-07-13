// routes/adminUserRoutes.ts
import express from 'express';
import { 
  getAllUsers, 
  getById, 
  updateUser, 
  deleteUser, 
  search 
} from '../controllers/userController';
import { authenticated } from '../middleware/authMiddleware';
import { isAdmin } from '../middleware/isAdmin';

const router = express.Router();


router.get('/users', authenticated,isAdmin,getAllUsers);
router.get('/users/search', authenticated,isAdmin,search);
router.get('/users/:id',authenticated,isAdmin, getById);
router.put('/users/:id', authenticated,isAdmin,updateUser);
router.delete('/users/:id', authenticated,isAdmin,deleteUser);

export default router;
