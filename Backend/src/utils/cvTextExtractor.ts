import pdf from 'pdf-parse';
import mammoth from 'mammoth';

export interface ExtractedText {
  text: string;
  success: boolean;
  error?: string;
}

export class CVTextExtractor {
  /**
   * Extract text from PDF files
   */
  static async extractFromPDF(buffer: Buffer): Promise<ExtractedText> {
    try {
      const data = await pdf(buffer);
      return {
        text: data.text,
        success: true
      };
    } catch (error) {
      return {
        text: '',
        success: false,
        error: `PDF extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  /**
   * Extract text from DOCX files
   */
  static async extractFromDOCX(buffer: Buffer): Promise<ExtractedText> {
    try {
      const result = await mammoth.extractRawText({ buffer });
      return {
        text: result.value,
        success: true
      };
    } catch (error) {
      return {
        text: '',
        success: false,
        error: `DOCX extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  /**
   * Extract text from plain text files
   */
  static async extractFromText(buffer: Buffer): Promise<ExtractedText> {
    try {
      const text = buffer.toString('utf-8');
      return {
        text: text,
        success: true
      };
    } catch (error) {
      return {
        text: '',
        success: false,
        error: `Text extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  /**
   * Extract text from any supported file format
   */
  static async extractText(buffer: Buffer, mimeType: string): Promise<ExtractedText> {
    switch (mimeType) {
      case 'application/pdf':
        return this.extractFromPDF(buffer);
      
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      case 'application/msword':
        return this.extractFromDOCX(buffer);
      
      case 'text/plain':
        return this.extractFromText(buffer);
      
      default:
        return {
          text: '',
          success: false,
          error: `Unsupported file type: ${mimeType}`
        };
    }
  }

  /**
   * Clean and normalize extracted text
   */
  static cleanText(text: string): string {
    return text
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .replace(/\n+/g, '\n') // Replace multiple newlines with single newline
      .trim(); // Remove leading/trailing whitespace
  }

  /**
   * Extract structured data from CV text
   */
  static extractStructuredData(text: string): {
    summary: string;
    bio: string;
    skills: string[];
    languages: string[];
    education: string[];
    experience: string[];
    projects: string[];
    certificates: string[];
    awards: string[];
  } {
    // Normalize text
    const clean = text.replace(/\r/g, '').replace(/\n{2,}/g, '\n');
    // Helper to extract section
    function extractSection(section: string, text: string): string {
      const regex = new RegExp(section + '[\s:·\-]*([\s\S]*?)(?=\n[A-Z][A-Z\s]+:|\n[A-Z][a-z]+:|\n[A-Z][a-z]+\n|$)', 'i');
      const match = text.match(regex);
      return match ? match[1].trim() : '';
    }
    // Summary: first paragraph or up to first section
    const summary = clean.split(/\n/)[0].trim();
    // Bio: up to SKILLS or EXPERIENCE or EDUCATION
    const bioMatch = clean.match(/([\s\S]*?)(?=SKILLS|EXPERIENCE|EDUCATION|PROJECTS|CERTIFICATES|AWARDS|LANGUAGES)/i);
    const bio = bioMatch ? bioMatch[1].trim() : summary;
    // Skills
    const skillsSection = extractSection('SKILLS', clean) || extractSection('● Programming Languages', clean);
    const skills = skillsSection
      ? skillsSection.split(/[•●,\n]/).map(s => s.trim()).filter(Boolean)
      : [];
    // Languages
    const langSection = extractSection('LANGUAGES', clean);
    const languages = langSection
      ? langSection.split(/[•●,\n]/).map(l => l.trim()).filter(Boolean)
      : [];
    // Education
    const eduSection = extractSection('EDUCATION', clean);
    const education = eduSection
      ? eduSection.split(/\n|•|●/).map(e => e.trim()).filter(Boolean)
      : [];
    // Experience
    const expSection = extractSection('EXPERIENCE', clean);
    const experience = expSection
      ? expSection.split(/\n|•|●/).map(e => e.trim()).filter(Boolean)
      : [];
    // Projects
    const projSection = extractSection('PROJECTS', clean);
    const projects = projSection
      ? projSection.split(/\n|•|●/).map(p => p.trim()).filter(Boolean)
      : [];
    // Certificates
    const certSection = extractSection('CERTIFICATES', clean) || extractSection('AWARDS', clean);
    const certificates = certSection
      ? certSection.split(/\n|•|●/).map(c => c.trim()).filter(Boolean)
      : [];
    // Awards
    const awardsSection = extractSection('AWARDS', clean);
    const awards = awardsSection
      ? awardsSection.split(/\n|•|●/).map(a => a.trim()).filter(Boolean)
      : [];
    return {
      summary,
      bio,
      skills,
      languages,
      education,
      experience,
      projects,
      certificates,
      awards
    };
  }
} 