import { Request, Response } from 'express';
import { sendEmail } from '../utils/mailer';
import { asyncHandler } from '../middleware/errorHandler';

export const sendContactMessage = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, subject, message } = req.body;

  console.log('Incoming contact form:', { name, email, subject, message });

  // Validate input fields
  if (!name || !email || !subject || !message) {
    return res.status(400).json({
      success: false,
      message: 'All fields are required (name, email, subject, message)',
    });
  }

  await sendEmail({ name, email, subject, message });

  res.status(200).json({
    success: true,
    message: 'Your message has been sent successfully!',
  });
});
