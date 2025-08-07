import { GoogleGenerativeAI } from '@google/generative-ai';

// Ensure the GEMINI_API_KEY environment variable is set
if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY environment variable not set.');
}

export const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);