import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../utils/error';
import { ApiResponse } from '../types/common.types';

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): void => {
  console.error('Error:', {
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Validation errors
  if (error instanceof ValidationError) {
    res.status(400).json({
      success: false,
      message: error.message,
      errors: error.errors ? Object.values(error.errors).flat() : []
    });
    return;
  }

  // Operational errors
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message
    });
    return;
  }

  // TypeORM/Database errors
  if (error.name === 'QueryFailedError') {
    let message = 'Database operation failed';
    let statusCode = 500;

    // Handle unique constraint violations
    if (error.message.includes('UNIQUE constraint failed')) {
      message = 'A record with this information already exists';
      statusCode = 409;
    }

    res.status(statusCode).json({
      success: false,
      message
    });
    return;
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
    return;
  }

  if (error.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      message: 'Token expired'
    });
    return;
  }

  // Multer errors
  if (error.name === 'MulterError') {
    let message = 'File upload error';
    let statusCode = 400;

    if (error.message === 'LIMIT_FILE_SIZE') {
      message = 'File size too large. Maximum size is 10MB';
    } else if (error.message === 'LIMIT_FILE_COUNT') {
      message = 'Too many files uploaded';
    } else if (error.message === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Unexpected file field';
    }

    res.status(statusCode).json({
      success: false,
      message
    });
    return;
  }

  // Default error
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : error.message
  });
};

// Async error wrapper
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};