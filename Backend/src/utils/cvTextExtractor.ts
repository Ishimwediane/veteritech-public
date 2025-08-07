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
   * Extract structured data from CV text for JSON response
   */
  static extractStructuredData(text: string): {
    summary: string;
    bio: string;
    experience: Array<{ title: string; company: string; startDate?: string; endDate?: string; description?: string }>;
    skills: string[];
    education: Array<{ degree: string; institution: string; year?: string }>;
    projects: Array<{ name: string; description?: string; technologies?: string[] }>;
  } {
    // Helper to extract a section by header
    function extractSection(text: string, sectionTitle: string, nextSectionTitles: string[]): string {
      const pattern = new RegExp(`${sectionTitle}\\s*[:\\-–]*\\s*`, 'i');
      const lines = text.split('\n');
      let startIndex = -1;
      for (let i = 0; i < lines.length; i++) {
        if (pattern.test(lines[i])) {
          startIndex = i;
          break;
        }
      }
      if (startIndex === -1) return '';
      let section = [];
      for (let i = startIndex + 1; i < lines.length; i++) {
        if (nextSectionTitles.some(title => new RegExp(`^${title}\\b`, 'i').test(lines[i]))) break;
        section.push(lines[i]);
      }
      return section.join('\n').trim();
    }
    
    // Split text into sections first
    const sections: { [key: string]: string } = {};
    const sectionHeaders = ['BACKGROUND', 'BIO', 'SUMMARY', 'SKILLS', 'EXPERIENCE', 'EDUCATION', 'PROJECTS', 'PORTFOLIO', 'CERTIFICATES', 'AWARDS', 'LANGUAGES'];
    
    // Find all sections
    for (let i = 0; i < sectionHeaders.length; i++) {
      const header = sectionHeaders[i];
      const nextHeaders = sectionHeaders.slice(i + 1);
      const section = extractSection(text, header, nextHeaders);
      if (section) {
        sections[header.toLowerCase()] = section;
      }
    }
    
    // Summary: first 2-3 lines or from SUMMARY/BACKGROUND section
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    let summary = lines.slice(0, 3).join(' ');
    if (sections['summary']) {
      summary = sections['summary'];
    } else if (sections['background']) {
      summary = sections['background'];
    }
    
    // Bio: from BIO section or first part before SKILLS/EXPERIENCE
    let bio = summary;
    if (sections['bio']) {
      bio = sections['bio'];
    } else {
      const bioMatch = text.match(/([\s\S]*?)(?=SKILLS|EXPERIENCE|EDUCATION|PROJECTS|PORTFOLIO|CERTIFICATES|AWARDS)/i);
      if (bioMatch) {
        bio = bioMatch[1].trim();
      }
    }
    
    // Skills: from SKILLS section
    const skillsSection = sections['skills'] || '';
    const skills = skillsSection
      ? skillsSection.replace(/●/g, '\n').split(/\n|,|•/).map(s => s.trim()).filter(s => s && s.length < 50)
      : [];
    
    // Experience: from EXPERIENCE section
    const expSection = sections['experience'] || '';
    const experience = expSection
      ? expSection.split(/\n{2,}|\n-+\n/).map(block => {
          const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
          const [title = '', company = '', ...rest] = lines;
          const desc = rest.join(' ');
          return title || company || desc ? { title, company, description: desc || undefined } : null;
        }).filter(Boolean) as { title: string; company: string; startDate?: string; endDate?: string; description?: string }[]
      : [];
    
    // Education: from EDUCATION section
    const eduSection = sections['education'] || '';
    const education = eduSection
      ? eduSection.split(/\n{2,}|\n-+\n/).map(block => {
          const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
          const [degree = '', institution = '', ...rest] = lines;
          const yearMatch = block.match(/\b(19|20)\d{2}\b/);
          return degree || institution ? { degree, institution, year: yearMatch ? yearMatch[0] : undefined } : null;
        }).filter(Boolean) as { degree: string; institution: string; year?: string }[]
      : [];
    
    // Projects: from PROJECTS or PORTFOLIO section
    const projSection = sections['projects'] || sections['portfolio'] || '';
    const projects = projSection
      ? projSection.split(/\n{2,}|\n-+\n/).map(block => {
          const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
          const [name = '', ...rest] = lines;
          const desc = rest.join(' ');
          // Try to extract technologies from the description
          const techMatch = desc.match(/Technologies?:?\s*([\w\s,]+)/i);
          const technologies = techMatch ? techMatch[1].split(',').map(t => t.trim()).filter(Boolean) : undefined;
          return name || desc ? { name, description: desc || undefined, technologies } : null;
        }).filter(Boolean) as { name: string; description?: string; technologies?: string[] }[]
      : [];
    
    return {
      summary,
      bio,
      experience,
      skills,
      education,
      projects
    };
  }
} 