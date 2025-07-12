import express, { Router } from 'express';
import { 
  signup, 
 
  login, 
  forgotPassword, 
  resetPassword 
} from '../controllers/authController';
import { validate } from '../middleware/validationMiddleware';
import { 
  signupSchema, 
   
  loginSchema, 
  forgotPasswordSchema, 
  resetPasswordSchema 
} from '../schema/authSchema';

const router: Router = express.Router();

router.post('/signup', validate(signupSchema), signup);

router.post('/login', validate(loginSchema), login);
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword);
router.post('/reset-password/:token', validate(resetPasswordSchema), resetPassword);

export default router;