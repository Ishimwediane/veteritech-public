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

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
    });
  }
);

router.get('/profile', authenticated, getProfile);
router.put('/profile', authenticated, updateProfile);


export default router;