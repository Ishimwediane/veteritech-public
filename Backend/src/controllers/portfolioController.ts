import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthenticatedRequest, ApiResponse } from '../types/common.types';
import { uploadToCloudinary } from '../utils/uploadToCloudinary';
import { CVTextExtractor } from '../utils/cvTextExtractor';
import VetPortfolio from '../models/VetPortfolio';
import VetEducation from '../models/VetEducation';
import VetExperience from '../models/VetExperience';
import VetSkills from '../models/VetSkills';
import VetCertifications from '../models/VetCertifications';
import VetAchievements from '../models/VetAchievements';
import CV from '../models/CV';

export const uploadCV = asyncHandler(async (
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
  try {
    // Upload file to Cloudinary
    let fileUrl: string | undefined = undefined;
    try {
      const uploadResult: any = await uploadToCloudinary(req.file.buffer, 'vet-cvs');
      fileUrl = uploadResult.secure_url;
    } catch (cloudErr) {
      return res.status(500).json({ success: false, message: 'File upload to Cloudinary failed', errors: [(cloudErr as Error).message] });
    }
    // Extract text from CV
    const extractedText = await CVTextExtractor.extractText(req.file.buffer, req.file.mimetype);
    if (!extractedText.success) {
      return res.status(400).json({ 
        success: false, 
        message: extractedText.error || 'Failed to extract text from CV' 
      });
    }
    // Clean the extracted text
    const cleanText = CVTextExtractor.cleanText(extractedText.text);
    // Extract structured data
    const structured = CVTextExtractor.extractStructuredData(cleanText);
    // Save to CV model
    const cv = await CV.create({
      userId,
      fileUrl,
      parsedData: structured
    });
    return res.status(200).json({
      success: true,
      message: 'CV uploaded, parsed, and saved successfully',
      data: cv
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error', errors: [(error as Error).message] });
  }
});

export const getPortfolioWithDetails = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const portfolio = await VetPortfolio.findOne({
    where: { userId },
    include: [
      { model: VetEducation, as: 'education' },
      { model: VetExperience, as: 'experience' },
      { model: VetSkills, as: 'skills' },
      { model: VetCertifications, as: 'certifications' },
      { model: VetAchievements, as: 'achievements' }
    ]
  });

  if (!portfolio) {
    return res.status(404).json({ success: false, message: 'Portfolio not found' });
  }

  res.json({
    success: true,
    message: 'Portfolio retrieved successfully',
    data: { portfolio }
  });
});
