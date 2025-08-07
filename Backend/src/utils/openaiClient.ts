// utils/openaiClient.ts
import { OpenAI } from 'openai';

export const openai = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY, // make sure this is in your .env
});
