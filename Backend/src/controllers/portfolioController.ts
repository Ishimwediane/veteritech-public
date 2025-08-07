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
import { NotFoundError } from '../utils/error';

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
    // Upload CV file to Cloudinary
    const uploadResult: any = await uploadToCloudinary(req.file.buffer, 'vet-cvs');
    const cvUrl = uploadResult.secure_url;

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

    let portfolio = await VetPortfolio.findOne({ where: { userId } });
    if (portfolio) {
      await portfolio.update({
        summary: structured.summary || '',
        bio: structured.summary || '',
        languages: structured.languages || [],
        specializations: structured.skills || [],
        yearsOfExperience: 0,
        availability: '',
        hourlyRate: 0
      });
    } else {
      portfolio = await VetPortfolio.create({
        userId,
        summary: structured.summary || '',
        bio: structured.summary || '',
        languages: structured.languages || [],
        specializations: structured.skills || [],
        yearsOfExperience: 0,
        availability: '',
        hourlyRate: 0
      });
    }

    // Just clear existing data for now
    await VetEducation.destroy({ where: { portfolioId: portfolio.id } });
    await VetExperience.destroy({ where: { portfolioId: portfolio.id } });
    await VetSkills.destroy({ where: { portfolioId: portfolio.id } });
    await VetCertifications.destroy({ where: { portfolioId: portfolio.id } });
    await VetAchievements.destroy({ where: { portfolioId: portfolio.id } });

    return res.status(200).json({
      success: true,
      message: 'CV uploaded and text extracted successfully',
      data: {
        portfolio,
        cvUrl,
        extracted: structured
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error', errors: [(error as Error).message] });
  }
});

export const getPortfolio = asyncHandler(async (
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

export const updatePortfolio = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const portfolio = await VetPortfolio.findOne({ where: { userId } });
  if (!portfolio) {
    return res.status(404).json({ success: false, message: 'Portfolio not found' });
  }

  const updateData = req.body;
  await portfolio.update(updateData);

  res.json({
    success: true,
    message: 'Portfolio updated successfully',
    data: { portfolio }
  });
});

export const deletePortfolio = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const portfolio = await VetPortfolio.findOne({ where: { userId } });
  if (!portfolio) {
    return res.status(404).json({ success: false, message: 'Portfolio not found' });
  }

  // Delete all related data
  await VetEducation.destroy({ where: { portfolioId: portfolio.id } });
  await VetExperience.destroy({ where: { portfolioId: portfolio.id } });
  await VetSkills.destroy({ where: { portfolioId: portfolio.id } });
  await VetCertifications.destroy({ where: { portfolioId: portfolio.id } });
  await VetAchievements.destroy({ where: { portfolioId: portfolio.id } });
  
  // Delete portfolio
  await portfolio.destroy();

  res.json({
    success: true,
    message: 'Portfolio deleted successfully'
  });
});

export const getVetPortfolio = asyncHandler(async (
  req: Request,
  res: Response<ApiResponse>
) => {
  const { userId } = req.params;
  
  const portfolio = await VetPortfolio.findOne({
    where: { userId: parseInt(userId) },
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