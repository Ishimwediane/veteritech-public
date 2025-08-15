// src/controllers/authController.ts
import { NextFunction, Request, RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

import { AuthService } from '../services/authService';
import { UserService } from '../services/userService';

import { generateJWT, generateResetToken } from '../utils/jwt';
import { sendResetPasswordEmail } from '../utils/mailer';
import { asyncHandler } from '../middleware/errorHandler';

import {
  SignupInput,
  LoginInput,
  ForgotPasswordInput,
  ResetPasswordInput
} from '../schema/authSchema';

import { AuthenticatedRequest, ApiResponse } from '../types/common.types';
import { ConflictError, NotFoundError, UnauthorizedError, ForbiddenError } from '../utils/error';

const authService = new AuthService();
const userService = new UserService();

// ✅ Signup (No email verification)
export const signup = asyncHandler(async (
  req: AuthenticatedRequest & SignupInput,
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const { name, email, password, role, address, specialization, availability,phoneNumber } = req.body;

  const existingUser = await userService.findByEmail(email);
  if (existingUser) {
    throw new ConflictError('User with this email already exists');
  }

  // Only include specialization and availability if role is veterinarian
  let userData: any = { name, email, password, role, address , phoneNumber };
  if (role === 'veterinarian') {
    userData.specialization = specialization;
    userData.availability = availability;
  }

  const newUser = await authService.create(userData);

  // Generate JWT token for the new user
  const token = generateJWT(newUser);

  res.status(201).json({
    success: true,
    message: 'User created successfully.',
    data: {
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phoneNumber: newUser.phoneNumber,
        role: newUser.role,
        address: newUser.address,
        specialization: newUser.specialization,
        availability: newUser.availability,
      },
      token
    }
  });
}) as RequestHandler;

// ✅ Login (No email verification check)
export const login = asyncHandler(async (
  req: AuthenticatedRequest & LoginInput,
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const { email, password } = req.body;

  const user = await authService.login(email, password);
  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  if (!user.isActive) {
    throw new ForbiddenError('Your account has been deactivated');
  }

  const token = generateJWT(user);

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        address: user.address,
        specialization: user.specialization,
        availability: user.availability,
      },
      token
    }
  });
});

// ✅ Forgot Password
export const forgotPassword = asyncHandler(async (
  req: AuthenticatedRequest & ForgotPasswordInput,
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const { email } = req.body;

  const user = await userService.findByEmail(email);
  if (!user) {
    throw new NotFoundError('No user found with that email address');
  }

  const token = generateResetToken(user.email);
  const resetLink = `${process.env.RESET_PASSWORD_URL}/${token}`;

  await sendResetPasswordEmail(email, resetLink);

  res.status(200).json({
    success: true,
    message: 'Password reset link sent to your email'
  });
});

// ✅ Reset Password
export const resetPassword = asyncHandler(async (
  req: AuthenticatedRequest & ResetPasswordInput,
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { email: string };
  const user = await userService.findByEmail(decoded.email);

  if (!user) {
    throw new NotFoundError('User');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await userService.update(user.id, { password: hashedPassword });

  res.status(200).json({
    success: true,
    message: 'Password reset successfully'
  });
});
