import express, { Router } from 'express';
import {
  signup,
  login,
  forgotPassword,
  resetPassword
} from '../controllers/authController';
import {
  getProfile,
  updateProfile
} from '../controllers/userController';
import { validate } from '../middleware/validationMiddleware';
import passport from '../config/passport';
import jwt from 'jsonwebtoken';
import {
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema
} from '../schema/authSchema';
import { authenticated } from '../middleware/authMiddleware';

const router: Router = express.Router();

router.post('/signup', validate(signupSchema), signup);

router.post('/login', validate(loginSchema), login);
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword);
router.post('/reset-password/:token', validate(resetPasswordSchema), resetPassword);
 router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);
router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/login-failed' }),
  (req, res) => {
    const user = req.user as any;
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '1d' }
    );

    // Redirect to frontend callback page with token and user data
    const userData = encodeURIComponent(JSON.stringify({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    }));

    // Update this URL to match your frontend domain
    const frontendUrl = process.env.NODE_ENV === 'production' 
      ? 'http://localhost:3000' 
      : 'https://your-frontend-domain.com';

    res.redirect(`${frontendUrl}/auth/google/callback?token=${token}&user=${userData}`);
  }
);

router.get('/profile', authenticated, getProfile);
router.put('/profile', authenticated, updateProfile);


export default router;