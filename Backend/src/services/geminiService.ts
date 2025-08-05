import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'AIzaSyA4lkOT7MBPdmZQYkXyEwvvleB12QaAj9Y');

export interface ExtractedCVData {
  summary?: string;
  bio?: string;
  yearsOfExperience?: number;
  specializations?: string[];
  languages?: string[];
  availability?: string;
  hourlyRate?: number;
  education: {
    degree: string;
    institution: string;
    graduationYear?: number;
    gpa?: number;
    description?: string;
  }[];
  experience: {
    title: string;
    company: string;
    startDate?: string;
    endDate?: string;
    current?: boolean;
    description?: string;
    achievements?: string[];
  }[];
  skills: {
    skillName: string;
    category: 'Technical' | 'Clinical' | 'Specialization';
    proficiencyLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  }[];
  certifications: {
    name: string;
    issuingOrganization: string;
    issueDate?: string;
    expiryDate?: string;
    credentialId?: string;
  }[];
  achievements: {
    title: string;
    description?: string;
    year?: number;
    category: 'Award' | 'Publication' | 'Research' | 'Membership';
  }[];
}

export class GeminiService {
  private model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

  async parseCV(cvText: string): Promise<ExtractedCVData> {
    try {
      const prompt = `
You are an expert CV/resume parser specializing in veterinary medicine. Extract the following information from the CV text below and return it as a valid JSON object. Focus on veterinary-specific information and ignore basic personal details like name, email, phone, address.

CV Text:
${cvText}

Please extract and structure the following information:

1. **Professional Summary/Bio**: A concise professional summary or bio
2. **Years of Experience**: Total years of veterinary experience
3. **Specializations**: Veterinary specializations (e.g., Small Animal Surgery, Emergency Medicine, Dermatology, etc.)
4. **Languages**: Languages spoken (if mentioned)
5. **Availability**: Work availability or schedule (if mentioned)
6. **Hourly Rate**: Hourly rate or pricing (if mentioned)
7. **Education**: All educational qualifications with degree, institution, graduation year, GPA, and description
8. **Experience**: Work experience with title, company, dates, description, and achievements
9. **Skills**: Technical, clinical, and specialization skills with proficiency levels
10. **Certifications**: Professional certifications with issuing organization, dates, and credential IDs
11. **Achievements**: Awards, publications, research, and professional memberships

Return the data in this exact JSON format:
{
  "summary": "Professional summary here",
  "bio": "Personal bio here",
  "yearsOfExperience": 5,
  "specializations": ["Small Animal Surgery", "Emergency Medicine"],
  "languages": ["English", "Spanish"],
  "availability": "Monday-Friday, 9 AM-6 PM",
  "hourlyRate": 150,
  "education": [
    {
      "degree": "Doctor of Veterinary Medicine",
      "institution": "University Name",
      "graduationYear": 2018,
      "gpa": 3.8,
      "description": "Specialized in small animal medicine"
    }
  ],
  "experience": [
    {
      "title": "Senior Veterinarian",
      "company": "Animal Clinic Name",
      "startDate": "2020-01-01",
      "endDate": null,
      "current": true,
      "description": "Lead veterinarian responsibilities",
      "achievements": ["Reduced surgery complications by 30%"]
    }
  ],
  "skills": [
    {
      "skillName": "Surgical Procedures",
      "category": "Technical",
      "proficiencyLevel": "Expert"
    }
  ],
  "certifications": [
    {
      "name": "Board Certified in Surgery",
      "issuingOrganization": "American College of Veterinary Surgeons",
      "issueDate": "2021-06-01",
      "expiryDate": "2026-06-01",
      "credentialId": "ACVS-12345"
    }
  ],
  "achievements": [
    {
      "title": "Veterinarian of the Year",
      "description": "Award description",
      "year": 2022,
      "category": "Award"
    }
  ]
}

Important notes:
- Use null for missing dates
- Use "Expert", "Advanced", "Intermediate", or "Beginner" for proficiency levels
- Use "Technical", "Clinical", or "Specialization" for skill categories
- Use "Award", "Publication", "Research", or "Membership" for achievement categories
- Ensure all dates are in YYYY-MM-DD format
- Only include veterinary-relevant information
- If information is not found, use null or empty arrays as appropriate
`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Failed to extract JSON from Gemini response');
      }

      const extractedData: ExtractedCVData = JSON.parse(jsonMatch[0]);
      
      // Validate and clean the data
      return this.validateAndCleanData(extractedData);
    } catch (error) {
      console.error('Error parsing CV with Gemini:', error);
      throw new Error(`CV parsing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private validateAndCleanData(data: ExtractedCVData): ExtractedCVData {
    // Ensure arrays exist
    data.education = data.education || [];
    data.experience = data.experience || [];
    data.skills = data.skills || [];
    data.certifications = data.certifications || [];
    data.achievements = data.achievements || [];
    data.specializations = data.specializations || [];
    data.languages = data.languages || [];

    // Validate proficiency levels
    data.skills = data.skills.map(skill => ({
      ...skill,
      proficiencyLevel: this.validateProficiencyLevel(skill.proficiencyLevel),
      category: this.validateSkillCategory(skill.category)
    }));

    // Validate achievement categories
    data.achievements = data.achievements.map(achievement => ({
      ...achievement,
      category: this.validateAchievementCategory(achievement.category)
    }));

    // Clean and validate dates
    data.experience = data.experience.map(exp => ({
      ...exp,
      startDate: this.validateDate(exp.startDate) || undefined,
      endDate: this.validateDate(exp.endDate) || undefined
    }));

    data.certifications = data.certifications.map(cert => ({
      ...cert,
      issueDate: this.validateDate(cert.issueDate) || undefined,
      expiryDate: this.validateDate(cert.expiryDate) || undefined
    }));

    return data;
  }

  private validateProficiencyLevel(level: string): 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' {
    const validLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
    return validLevels.includes(level) ? level as any : 'Intermediate';
  }

  private validateSkillCategory(category: string): 'Technical' | 'Clinical' | 'Specialization' {
    const validCategories = ['Technical', 'Clinical', 'Specialization'];
    return validCategories.includes(category) ? category as any : 'Technical';
  }

  private validateAchievementCategory(category: string): 'Award' | 'Publication' | 'Research' | 'Membership' {
    const validCategories = ['Award', 'Publication', 'Research', 'Membership'];
    return validCategories.includes(category) ? category as any : 'Award';
  }

  private validateDate(dateStr?: string): string | null {
    if (!dateStr) return null;
    
    // Try to parse and format the date
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return null;
    
    return date.toISOString().split('T')[0]; // Return YYYY-MM-DD format
  }
}

export default new GeminiService(); 