// controllers/cv.controller.ts

import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { uploadToCloudinary } from '../utils/uploadToCloudinary';
import { CVTextExtractor } from '../utils/cvTextExtractor';
import { AICVParser } from '../utils/aiCVParser';
import CV from '../models/CV';
import { AuthenticatedRequest, ApiResponse } from '../types/common.types';

/**
 * Uploads and parses a CV file using AI, then saves the result to the database.
 * Checks if user already has a CV and prevents multiple uploads.
 */
export const uploadCVWithAI = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  if (!req.file) {
    return res.status(400).json({ success: false, message: 'CV file is required' });
  }

  // Check if user already has a CV
  const existingCV = await CV.findOne({ where: { userId } });
  if (existingCV) {
    return res.status(400).json({ 
      success: false, 
      message: 'You already have a CV uploaded. Please update your existing CV or delete it first before uploading a new one.',
      data: {
        existingCV: {
          id: existingCV.id,
          fileUrl: existingCV.fileUrl,
          createdAt: existingCV.createdAt,
          updatedAt: existingCV.updatedAt
        }
      }
    });
  }

  let fileUrl = '';
  let structured: any;

  try {
    // 1. Upload to Cloudinary
    const uploadResult: any = await uploadToCloudinary(req.file.buffer, 'vet-cvs');
    fileUrl = uploadResult.secure_url;

    // 2. Extract raw text from the CV
    const extractedText = await CVTextExtractor.extractText(req.file.buffer, req.file.mimetype);
    if (!extractedText.success) {
      throw new Error(extractedText.error || 'Text extraction failed');
    }

    // 3. Clean the extracted text
    const cleanText = CVTextExtractor.cleanText(extractedText.text);

    // 4. Use Gemini AI to extract structured info
    structured = await AICVParser.extractStructuredData(cleanText);

    if ('error' in structured) {
      throw new Error(structured.raw || structured.error);
    }

    // 5. Save to DB
    const cv = await CV.create({
      userId,
      fileUrl,
      parsedData: structured,
    });

    // 6. Respond
    return res.status(200).json({
      success: true,
      message: 'CV uploaded, parsed with Gemini AI, and saved successfully',
      data: cv,
    });
  } catch (error) {
    console.error('Error in uploadCVWithAI:', error);
    return res.status(500).json({
      success: false,
      message: 'An error occurred during CV processing.',
      errors: [(error as Error).message],
    });
  }
});

// ----------------------------------------------------------------------------------------------------

/**
 * Updates an existing CV's parsed data. Only the CV owner can perform this action.
 */
export const updateCV = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
) => {
  const userId = req.user?.id;
  const { id } = req.params;
  const updatedData = req.body;

  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const cv = await CV.findOne({ where: { id, userId } });
  if (!cv) {
    return res.status(404).json({ 
      success: false, 
      message: 'CV not found or you do not have permission to edit it' 
    });
  }

  // Update the parsedData field
  cv.parsedData = updatedData;
  await cv.save();

  // Refetch the full CV record for a complete response
  const updatedCV = await CV.findByPk(id);
  if (!updatedCV) {
    return res.status(500).json({ 
      success: false, 
      message: 'Error retrieving updated CV' 
    });
  }

  return res.status(200).json({
    success: true,
    message: 'CV updated successfully',
    data: {
      id: updatedCV.id,
      userId: updatedCV.userId,
      fileUrl: updatedCV.fileUrl,
      parsedData: updatedCV.parsedData,
      createdAt: updatedCV.createdAt,
      updatedAt: updatedCV.updatedAt
    }
  });
});


// ----------------------------------------------------------------------------------------------------

/**
 * Deletes a CV. Only the CV owner can perform this action.
 */
export const deleteCV = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
) => {
  const userId = req.user?.id;
  const { id } = req.params;

  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const cv = await CV.findOne({ where: { id, userId } });
  if (!cv) {
    return res.status(404).json({ success: false, message: 'CV not found or you do not have permission to delete it' });
  }

  await cv.destroy();

  return res.status(200).json({
    success: true,
    message: 'CV deleted successfully',
  });
});

// ----------------------------------------------------------------------------------------------------

/**
 * Retrieves a CV's parsed data for public viewing.
 */
export const getCV = asyncHandler(async (
    req: Request,
    res: Response<ApiResponse>
  ) => {
    const { id } = req.params;
  
    const cv = await CV.findByPk(id);
    if (!cv) {
      return res.status(404).json({ success: false, message: 'CV not found' });
    }
  
    // Correction: Add the 'message' property to the response object.
    return res.status(200).json({
      success: true,
      message: 'CV data retrieved successfully', // <-- Added this line
      data: cv.parsedData,
    });
  });

// ----------------------------------------------------------------------------------------------------

/**
 * Retrieves the authenticated user's own CV.
 * Users can only access their own CV data.
 */
export const getMyCV = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const cv = await CV.findOne({ where: { userId } });
  if (!cv) {
    return res.status(404).json({ 
      success: false, 
      message: 'No CV found for this user. Please upload your CV first.' 
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Your CV data retrieved successfully',
    data: {
      id: cv.id,
      userId: cv.userId,
      fileUrl: cv.fileUrl,
      parsedData: cv.parsedData,
      createdAt: cv.createdAt,
      updatedAt: cv.updatedAt
    },
  });
});

// ----------------------------------------------------------------------------------------------------

/**
 * Downloads a CV file by redirecting to the Cloudinary URL.
 * Only the CV owner can download their own CV.
 */
export const downloadCV = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const userId = req.user?.id;
  const { id } = req.params;

  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const cv = await CV.findOne({ where: { id, userId } });
  if (!cv) {
    return res.status(404).json({ success: false, message: 'CV not found or you do not have permission to download it' });
  }

  if (!cv.fileUrl) {
    return res.status(404).json({ success: false, message: 'CV file not found' });
  }

  // Redirect to the Cloudinary URL for download
  res.redirect(cv.fileUrl);
});

// ----------------------------------------------------------------------------------------------------

/**
 * Downloads the authenticated user's own CV file.
 */
export const downloadMyCV = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const cv = await CV.findOne({ where: { userId } });
  if (!cv) {
    return res.status(404).json({ 
      success: false, 
      message: 'No CV found for this user. Please upload your CV first.' 
    });
  }

  if (!cv.fileUrl) {
    return res.status(404).json({ success: false, message: 'CV file not found' });
  }

  // Redirect to the Cloudinary URL for download
  res.redirect(cv.fileUrl);
});

// ----------------------------------------------------------------------------------------------------

/**
 * Retrieves all CVs for a specific user (for admin purposes or public viewing).
 * This endpoint can be used to get CVs for veterinarians or other users.
 */
export const getUserCV = asyncHandler(async (
  req: Request,
  res: Response<ApiResponse>
) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({ success: false, message: 'User ID is required' });
  }

  const cv = await CV.findOne({ where: { userId: parseInt(userId) } });
  if (!cv) {
    return res.status(404).json({ 
      success: false, 
      message: 'No CV found for this user' 
    });
  }

  return res.status(200).json({
    success: true,
    message: 'User CV data retrieved successfully',
    data: {
      id: cv.id,
      userId: cv.userId,
      fileUrl: cv.fileUrl,
      parsedData: cv.parsedData,
      createdAt: cv.createdAt,
      updatedAt: cv.updatedAt
    },
  });
});

// ----------------------------------------------------------------------------------------------------

/**
 * Retrieves all CVs belonging to the authenticated user.
 */
export const getUserCVs = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
) => {
  const userId = req.user?.id;
  
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const userCVs = await CV.findAll({ where: { userId } });

  return res.status(200).json({
    success: true,
    message: userCVs.length > 0
      ? 'User CVs retrieved successfully'
      : 'No CVs found for this user.',
    data: userCVs, // Will be [] if none
  });
});

  
  

  