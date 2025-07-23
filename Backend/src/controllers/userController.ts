import { Response, NextFunction } from 'express';
import { UserService } from '../services/userService';
import { asyncHandler } from '../middleware/errorHandler';
import { 
  UpdateUserInput, 
  GetUserByIdInput, 
  SearchUsersInput, 
  DeleteUserInput,
  CreateUserByAdminInput 
} from '../schema/userSchema';
import { AuthenticatedRequest, ApiResponse } from '../types/common.types';
import { NotFoundError, ConflictError } from '../utils/error';
import bcrypt from 'bcrypt';
import { UserReport } from '../models/Report';
import { isAdmin } from '../middleware/isAdmin';
import Users from '../models/user';
import { sendVerificationEmail, sendResetPasswordEmail, sendEmail } from '../utils/mailer';

const userService = new UserService();

export const getAllUsers = asyncHandler(async (
  req: AuthenticatedRequest, 
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const users = await userService.findAll();
  
  res.json({
    success: true,
    message: 'Users retrieved successfully',
    data: { users }
  });
});

export const search = asyncHandler(async (
  req: AuthenticatedRequest & SearchUsersInput, 
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const { name } = req.query;
  
  const users = name ? await userService.findByName(name) : [];
  
  res.json({
    success: true,
    message: 'Search completed successfully',
    data: { users, count: users.length }
  });
});

export const getById = asyncHandler(async (
  req: AuthenticatedRequest & GetUserByIdInput, 
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const { id } = req.params;
  
  const user = await userService.findById(id);
  if (!user) {
    throw new NotFoundError('User');
  }
  
  res.json({
    success: true,
    message: 'User retrieved successfully',
    data: { user }
  });
});

export const updateUser = asyncHandler(async (
  req: AuthenticatedRequest & UpdateUserInput, 
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const { id } = req.params;
  const updateData = req.body;

  // Check if user exists
  const existingUser = await userService.findById(id);
  if (!existingUser) {
    throw new NotFoundError('User');
  }

  // Check email uniqueness if email is being updated
  if (updateData.email && updateData.email !== existingUser.email) {
    const userWithEmail = await userService.findByEmail(updateData.email);
    if (userWithEmail) {
      throw new ConflictError('Email is already in use');
    }
  }
  
  const updatedUser = await userService.update(id, updateData);
  
  res.json({
    success: true,
    message: 'User updated successfully',
    data: { user: updatedUser }
  });
});

export const deleteUser = asyncHandler(async (
  req: AuthenticatedRequest & DeleteUserInput, 
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const { id } = req.params;
  
  const user = await userService.findById(id);
  if (!user) {
    throw new NotFoundError('User');
  }
  
  const deleted = await userService.delete(id);
  if (!deleted) {
    throw new Error('Failed to delete user');
  }
  
  res.json({
    success: true,
    message: 'User deleted successfully'
  });
});

export const getProfile = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  const user = await userService.findById(userId);
  if (!user) {
    throw new NotFoundError('User');
  }
  res.json({
    success: true,
    message: 'Profile retrieved successfully',
    data: { user }
  });
});

export const updateProfile = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  const updateData = req.body;
  // Optionally, filter allowed fields here
  const updatedUser = await userService.update(userId, updateData);
  if (!updatedUser) {
    throw new NotFoundError('User');
  }
  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: { user: updatedUser }
  });
});

export const getAllVeterinarians = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const veterinarians = await userService.findAllByRole('veterinarian');
  res.json({
    success: true,
    message: 'Veterinarians retrieved successfully',
    data: { veterinarians }
  });
});

export const createUserByAdmin = asyncHandler(async (
  req: AuthenticatedRequest & CreateUserByAdminInput,
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const { name, email, password, role, address, specialization, availability } = req.body;

  // Check if user already exists
  const existingUser = await userService.findByEmail(email);
  if (existingUser) {
    throw new ConflictError('User with this email already exists');
  }

  // Use provided password or default
  const plainPassword = password || 'Veteritech@123';
  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  // Only include specialization and availability if role is veterinarian
  let userData: any = { name, email, password: hashedPassword, role, address };
  if (role === 'veterinarian') {
    userData.specialization = specialization;
    userData.availability = availability;
  }

  const newUser = await userService.create(userData);

  // Send email to the new user with their credentials
  await sendEmail({
    name,
    email,
    subject: 'Your Veteritech Account',
    message: `Hello ${name},<br>Your account has been created.<br>Email: ${email}<br>Password: ${plainPassword}<br>Please log in and change your password after your first login.`
  });

  res.status(201).json({
    success: true,
    message: 'User created successfully by admin.',
    data: {
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        address: newUser.address,
        specialization: newUser.specialization,
        availability: newUser.availability,
      }
    }
  });
});

export const reportUser = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const reporterId = req.user?.id;
  const { reportedUserId, reason, description } = req.body;
  if (!reporterId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  if (!reportedUserId || !reason) {
    return res.status(400).json({ success: false, message: 'reportedUserId and reason are required.' });
  }
  if (reporterId === reportedUserId) {
    return res.status(400).json({ success: false, message: 'You cannot report yourself.' });
  }
  const report = await UserReport.create({
    reporterId,
    reportedUserId,
    reason,
    description,
    status: 'pending',
  });
  res.status(201).json({ success: true, message: 'Report submitted.', data: { report } });
});

export const deactivateUser = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const id = Number(req.params.id);
  // Only admin can deactivate
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Forbidden: Admins only' });
  }
  const user = await userService.findById(id);
  if (!user) {
    throw new NotFoundError('User');
  }
  if (user.isActive === false) {
    return res.status(400).json({ success: false, message: 'User is already deactivated' });
  }
  const updatedUser = await userService.update(id, { isActive: false });
  res.json({
    success: true,
    message: 'User deactivated successfully',
    data: { user: updatedUser }
  });
});

export const activateUser = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const id = Number(req.params.id);
  // Only admin can activate
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Forbidden: Admins only' });
  }
  const user = await userService.findById(id);
  if (!user) {
    throw new NotFoundError('User');
  }
  if (user.isActive === true) {
    return res.status(400).json({ success: false, message: 'User is already active' });
  }
  const updatedUser = await userService.update(id, { isActive: true });
  res.json({
    success: true,
    message: 'User activated successfully',
    data: { user: updatedUser }
  });
});

export const getAllUsersIncludingInactive = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Forbidden: Admins only' });
  }
  const users = await userService.findAllIncludingInactive();
  res.json({
    success: true,
    message: 'All users (including inactive) retrieved successfully',
    data: { users }
  });
});

export const getAllUserReports = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Forbidden: Admins only' });
  }
  const reports = await UserReport.findAll({
    order: [['createdAt', 'DESC']],
    include: [
      { model: Users, as: 'reporter', attributes: ['id', 'name', 'email'] },
      { model: Users, as: 'reportedUser', attributes: ['id', 'name', 'email'] }
    ]
  });
  res.json({
    success: true,
    message: 'All user reports retrieved successfully',
    data: { reports }
  });
});

export const changePassword = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>,
  next: NextFunction
) => {
  const userId = req.user?.id;
  const { oldPassword, newPassword } = req.body;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  if (!oldPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Both old and new passwords are required.' });
  }
  const user = await userService.findById(userId);
  if (!user) {
    throw new NotFoundError('User');
  }
  const isMatch = await bcrypt.compare(oldPassword, user.password);
  if (!isMatch) {
    return res.status(400).json({ success: false, message: 'Old password is incorrect.' });
  }
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await userService.update(userId, { password: hashedPassword });
  res.json({ success: true, message: 'Password changed successfully.' });
});