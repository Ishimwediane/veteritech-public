// controllers/cv.controller.ts
import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { uploadToCloudinary } from '../utils/uploadToCloudinary';
import { CVTextExtractor } from '../utils/cvTextExtractor';
import { AICVParser } from '../utils/aiCVParser';
import CV from '../models/CV';
import { AuthenticatedRequest, ApiResponse } from '../types/common.types';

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

  // 1. Upload to Cloudinary
  let fileUrl: string;
  try {
    const uploadResult: any = await uploadToCloudinary(req.file.buffer, 'vet-cvs');
    fileUrl = uploadResult.secure_url;
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'File upload to Cloudinary failed',
      errors: [(error as Error).message]
    });
  }

  // 2. Extract raw text from the CV
  const extractedText = await CVTextExtractor.extractText(req.file.buffer, req.file.mimetype);
  if (!extractedText.success) {
    return res.status(400).json({
      success: false,
      message: extractedText.error || 'Text extraction failed'
    });
  }

  // 3. Clean the extracted text
  const cleanText = CVTextExtractor.cleanText(extractedText.text);

  // 4. Use OpenAI to extract structured info
  const structured = await AICVParser.extractStructuredData(cleanText);

  if ('error' in structured) {
    return res.status(500).json({
      success: false,
      message: structured.error,
      errors: [structured.raw]
    });
  }

  // 5. Save to DB
  const cv = await CV.create({
    userId,
    fileUrl,
    parsedData: structured
  });

  // 6. Respond
  return res.status(200).json({
    success: true,
    message: 'CV uploaded, parsed with AI, and saved successfully',
    data: cv
  });
});
