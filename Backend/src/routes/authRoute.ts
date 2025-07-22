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

router.get('/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/login-failed' }),
  (req, res) => {
    const user = req.user as any;

    const token = jwt.sign({
      id: user.id,
      email: user.email,
      role: user.role
    }, process.env.JWT_SECRET!, { expiresIn: '1d' });

    const userData = encodeURIComponent(JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    }));

    const frontendUrl = process.env.NODE_ENV === 'production'
      ? 'http://localhost:3000' // <-- your deployed frontend
      : 'https://your-frontend.com';    // <-- your local frontend

    // If popup=true, always redirect to popup-callback
    if (req.query.popup === 'true') {
      res.redirect(`${frontendUrl}/auth/google/popup-callback?token=${token}&user=${userData}`);
    } else if (req.query.redirect === 'true') {
      res.redirect(`${frontendUrl}/auth/google/callback?token=${token}&user=${userData}`);
    } else {
      res.json({
        success: true,
        message: 'Login with Google successful',
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
          token
        }
      });
    }
  }
);

router.get('/profile', authenticated, getProfile);
router.put('/profile', authenticated, updateProfile);


export default router;