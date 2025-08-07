import { genAI } from './geminiClient';

export class AICVParser {
  static async extractStructuredData(text: string) {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' }); // You can use gemini-pro or gemini-1.5-flash
    
    const prompt = `
You are an AI CV parser. Extract structured information from the following CV text and return JSON with:
- bio
- summary
- skills (string[])
- experience (array of { title, company, startDate?, endDate?, description? })
- education (array of { degree, institution, year? })
- projects (array of { name, description?, technologies? })

Return only valid JSON. CV Text:

"""
${text}
"""`;

    try {
      const result = await model.generateContent(prompt);
      const response = result.response;
      const resultText = response.text();

      // Gemini sometimes returns markdown code blocks, so we need to clean the response.
      const jsonText = resultText.replace(/```json|```/g, '').trim();

      return JSON.parse(jsonText);
    } catch (error) {
      console.error('Error parsing with Gemini AI:', error);
      return { error: 'Invalid response from AI', raw: (error as Error).message };
    }
  }
}