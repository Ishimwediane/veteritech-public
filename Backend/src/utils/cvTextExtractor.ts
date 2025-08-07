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
   * Extract structured data from CV text using section-based parsing
   */
  static extractStructuredData(text: string): {
    summary: string;
    skills: string[];
    experience: string[];
    education: string[];
    languages: string[];
    awards: string[];
  } {
    function extractSection(text: string, sectionTitle: string): string {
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
        if (/^[A-Z][A-Z\s]*$/.test(lines[i])) break; // Stop if next ALL CAPS section
        section.push(lines[i]);
      }
      return section.join(' ').trim();
    }
    function extractSkills(text: string): string[] {
      const match = text.match(/SKILLS\s*[:\-–]*\s*(.*?)EXPERIENCE/i);
      if (!match) return [];
      const skillsText = match[1].replace(/●/g, '\n');
      return skillsText.split('\n').map(s => s.trim()).filter(Boolean);
    }
    function extractExperience(text: string): string[] {
      const match = text.match(/EXPERIENCE\s*[:\-–]*\s*(.*?)EDUCATION/i);
      if (!match) return [];
      const lines = match[1].split('●').map(line => line.trim()).filter(Boolean);
      return lines;
    }
    function extractEducation(text: string): string[] {
      const match = text.match(/EDUCATION\s*[:\-–]*\s*(.*?)LANGUAGES/i);
      if (!match) return [];
      const lines = match[1].split('\n').map(line => line.trim()).filter(Boolean);
      return lines;
    }
    function extractLanguages(text: string): string[] {
      const match = text.match(/LANGUAGES\s*[:\-–]*\s*(.*?)AWARDS/i);
      if (!match) return [];
      return match[1]
        .replace(/\(.*?\)/g, '')
        .split(/[\n,]/)
        .map(l => l.trim())
        .filter(Boolean);
    }
    function extractAwards(text: string): string[] {
      const match = text.match(/AWARDS\s*[:\-–]*\s*(.*?)References/i);
      if (!match) return [];
      const lines = match[1].split(/●|\n/).map(line => line.trim()).filter(Boolean);
      return lines;
    }
    // Compose result
    return {
      summary: text.slice(0, 300),
      skills: extractSkills(text),
      experience: extractExperience(text),
      education: extractEducation(text),
      languages: extractLanguages(text),
      awards: extractAwards(text),
    };
  }
} 