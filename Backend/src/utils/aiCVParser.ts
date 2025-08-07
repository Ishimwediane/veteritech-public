// utils/aiCVParser.ts
import { openai } from './openaiClient';

export class AICVParser {
  static async extractStructuredData(text: string) {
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

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
    });

    const resultText = response.choices[0].message.content;

    try {
      return JSON.parse(resultText || '');
    } catch (error) {
      return { error: 'Invalid JSON returned by AI', raw: resultText };
    }
  }
}
