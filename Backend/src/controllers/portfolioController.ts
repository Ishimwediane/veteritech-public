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
    // 1. Upload to Cloudinary
    const uploadResult: any = await uploadToCloudinary(req.file.buffer, 'vet-cvs');
    const cvUrl = uploadResult.secure_url;

    // 2. Extract raw text
    const extractedText = await CVTextExtractor.extractText(req.file.buffer, req.file.mimetype);
    if (!extractedText.success) {
      return res.status(400).json({
        success: false,
        message: extractedText.error || 'Failed to extract text from CV'
      });
    }

    // 3. Clean + structure the text
    const cleanText = CVTextExtractor.cleanText(extractedText.text);
    const structured = CVTextExtractor.extractStructuredData(cleanText);

    // 4. Create or update portfolio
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

    // 5. Clear previous sub-records
    await VetEducation.destroy({ where: { portfolioId: portfolio.id } });
    await VetExperience.destroy({ where: { portfolioId: portfolio.id } });
    await VetSkills.destroy({ where: { portfolioId: portfolio.id } });
    await VetCertifications.destroy({ where: { portfolioId: portfolio.id } });
    await VetAchievements.destroy({ where: { portfolioId: portfolio.id } });

    // 6. Insert new education
    if (Array.isArray(structured.education)) {
      for (const edu of structured.education) {
        await VetEducation.create({ portfolioId: portfolio.id, description: edu });
      }
    }

    // 7. Insert new experience
    if (Array.isArray(structured.experience)) {
      for (const exp of structured.experience) {
        await VetExperience.create({ portfolioId: portfolio.id, description: exp });
      }
    }

    // 8. Insert new skills
    if (Array.isArray(structured.skills)) {
      for (const skill of structured.skills) {
        await VetSkills.create({ portfolioId: portfolio.id, name: skill });
      }
    }

    // 9. Insert new certifications
    if (Array.isArray(structured.certifications)) {
      for (const cert of structured.certifications) {
        await VetCertifications.create({ portfolioId: portfolio.id, title: cert });
      }
    }

    // 10. Insert new achievements/awards
    if (Array.isArray(structured.awards)) {
      for (const award of structured.awards) {
        await VetAchievements.create({ portfolioId: portfolio.id, title: award });
      }
    }

    // 11. Fetch full portfolio to return
    const updatedPortfolio = await VetPortfolio.findOne({
      where: { userId },
      include: [
        { model: VetEducation, as: 'education' },
        { model: VetExperience, as: 'experience' },
        { model: VetSkills, as: 'skills' },
        { model: VetCertifications, as: 'certifications' },
        { model: VetAchievements, as: 'achievements' }
      ]
    });

    return res.status(200).json({
      success: true,
      message: 'CV uploaded, text extracted, and portfolio updated successfully',
      data: {
        portfolio: updatedPortfolio,
        cvUrl
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error',
      errors: [(error as Error).message]
    });
  }
});
