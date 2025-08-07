// utils/aiCVParser.ts
import { genAI } from './geminiClient';

export class AICVParser {
  static async extractStructuredData(text: string) {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }); // Use your chosen Gemini model
    
    const prompt = `
You are an AI CV parser. Extract structured information from the following CV text and return JSON with:
- bio
- summary
- skills (string[])
- experience (array of { title, company, startDate?, endDate?, description? })
- education (array of { degree, institution, year? })
- projects (array of { name, description?, technologies? })
- certificates (array of { name, issuer, year? }) // Add the new field here

Return only valid JSON. CV Text:

"""
${text}
"""`;

    try {
      const result = await model.generateContent(prompt);
      const response = result.response;
      const resultText = response.text();

      const jsonText = resultText.replace(/```json|```/g, '').trim();

      return JSON.parse(jsonText);
    } catch (error) {
      console.error('Error parsing with Gemini AI:', error);
      return { error: 'Invalid response from AI', raw: (error as Error).message };
    }
  }
}