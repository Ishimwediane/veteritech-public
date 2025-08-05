import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthenticatedRequest, ApiResponse } from '../types/common.types';
import { uploadToCloudinary } from '../utils/uploadToCloudinary';
import { CVTextExtractor } from '../utils/cvTextExtractor';
import geminiService, { ExtractedCVData } from '../services/geminiService';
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

    // Parse CV using Gemini AI
    const parsedData: ExtractedCVData = await geminiService.parseCV(cleanText);

    // Check if portfolio already exists
    let portfolio = await VetPortfolio.findOne({ where: { userId } });
    
    if (portfolio) {
      // Update existing portfolio
      await portfolio.update({
        summary: parsedData.summary,
        bio: parsedData.bio,
        yearsOfExperience: parsedData.yearsOfExperience,
        specializations: parsedData.specializations,
        languages: parsedData.languages,
        availability: parsedData.availability,
        hourlyRate: parsedData.hourlyRate
      });
    } else {
      // Create new portfolio
      portfolio = await VetPortfolio.create({
        userId,
        summary: parsedData.summary,
        bio: parsedData.bio,
        yearsOfExperience: parsedData.yearsOfExperience,
        specializations: parsedData.specializations,
        languages: parsedData.languages,
        availability: parsedData.availability,
        hourlyRate: parsedData.hourlyRate
      });
    }

    // Clear existing data and insert new data
    await VetEducation.destroy({ where: { portfolioId: portfolio.id } });
    await VetExperience.destroy({ where: { portfolioId: portfolio.id } });
    await VetSkills.destroy({ where: { portfolioId: portfolio.id } });
    await VetCertifications.destroy({ where: { portfolioId: portfolio.id } });
    await VetAchievements.destroy({ where: { portfolioId: portfolio.id } });

    // Insert education data
    if (parsedData.education.length > 0) {
      await VetEducation.bulkCreate(
        parsedData.education.map(edu => ({
          portfolioId: portfolio.id,
          degree: edu.degree,
          institution: edu.institution,
          graduationYear: edu.graduationYear,
          gpa: edu.gpa,
          description: edu.description
        }))
      );
    }

    // Insert experience data
    if (parsedData.experience.length > 0) {
      await VetExperience.bulkCreate(
        parsedData.experience.map(exp => ({
          portfolioId: portfolio.id,
          title: exp.title,
          company: exp.company,
          startDate: exp.startDate ? new Date(exp.startDate) : undefined,
          endDate: exp.endDate ? new Date(exp.endDate) : undefined,
          current: exp.current || false,
          description: exp.description,
          achievements: exp.achievements
        }))
      );
    }

    // Insert skills data
    if (parsedData.skills.length > 0) {
      await VetSkills.bulkCreate(
        parsedData.skills.map(skill => ({
          portfolioId: portfolio.id,
          skillName: skill.skillName,
          category: skill.category,
          proficiencyLevel: skill.proficiencyLevel
        }))
      );
    }

    // Insert certifications data
    if (parsedData.certifications.length > 0) {
      await VetCertifications.bulkCreate(
        parsedData.certifications.map(cert => ({
          portfolioId: portfolio.id,
          name: cert.name,
          issuingOrganization: cert.issuingOrganization,
          issueDate: cert.issueDate ? new Date(cert.issueDate) : undefined,
          expiryDate: cert.expiryDate ? new Date(cert.expiryDate) : undefined,
          credentialId: cert.credentialId
        }))
      );
    }

    // Insert achievements data
    if (parsedData.achievements.length > 0) {
      await VetAchievements.bulkCreate(
        parsedData.achievements.map(achievement => ({
          portfolioId: portfolio.id,
          title: achievement.title,
          description: achievement.description,
          year: achievement.year,
          category: achievement.category
        }))
      );
    }

    res.status(201).json({
      success: true,
      message: 'CV uploaded and parsed successfully',
      data: {
        portfolioId: portfolio.id,
        cvUrl,
        parsedData
      }
    });

  } catch (error) {
    console.error('CV upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process CV',
      errors: { general: [error instanceof Error ? error.message : 'Unknown error'] }
    });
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