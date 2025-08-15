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
      .replace(/[ \t]+/g, ' ')        // Replace tabs and multiple spaces with single space
      .replace(/\n{2,}/g, '\n\n')     // Preserve paragraph breaks
      .replace(/[ ]*\n[ ]*/g, '\n')   // Clean spaces around line breaks
      .trim();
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
    // Normalize text - preserve line breaks but clean up spacing
    const normalizedText = text.replace(/\s+/g, ' ').replace(/\n\s*/g, '\n');
    
    // Helper to extract a section by header with more flexible matching
    function extractSection(text: string, sectionTitles: string[]): string {
      const lines = text.split('\n');
      let startIndex = -1;
      let endIndex = lines.length;
      
      // Find section start
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim().toUpperCase();
        if (sectionTitles.some(title => 
          line.startsWith(title.toUpperCase()) || 
          line.includes(title.toUpperCase())
        )) {
          startIndex = i;
          break;
        }
      }
      
      if (startIndex === -1) return '';
      
      // Find section end (next major section)
      const majorSections = ['SKILLS', 'EXPERIENCE', 'EDUCATION', 'PROJECTS', 'PORTFOLIO', 'CERTIFICATES', 'AWARDS', 'LANGUAGES', 'REFERENCES'];
      const currentSectionTitles = sectionTitles.map(s => s.toUpperCase());
      
      for (let i = startIndex + 1; i < lines.length; i++) {
        const line = lines[i].trim().toUpperCase();
        if (majorSections.some(section => 
          !currentSectionTitles.includes(section) && 
          (line.startsWith(section) || line === section)
        )) {
          endIndex = i;
          break;
        }
      }
      
      return lines.slice(startIndex + 1, endIndex).join('\n').trim();
    }
    
    // Extract basic info (name, contact, etc.)
    const lines = normalizedText.split('\n').filter(line => line.trim());
    let bio = '';
    let summary = '';
    
    // Find the background/summary section
    const backgroundSection = extractSection(normalizedText, ['BACKGROUND', 'SUMMARY', 'OBJECTIVE', 'PROFILE']);
    if (backgroundSection) {
      summary = backgroundSection;
      bio = backgroundSection.split('.')[0] + '.'; // First sentence as bio
    } else {
      // Fallback: use first few lines
      const firstLines = lines.slice(0, 5).join(' ');
      bio = firstLines;
      summary = firstLines;
    }
    
    // Extract Skills
    const skillsSection = extractSection(normalizedText, ['SKILLS']);
    let skills: string[] = [];
    
    if (skillsSection) {
      // Parse skills more intelligently
      const skillLines = skillsSection.split('\n');
      skills = [];
      
      skillLines.forEach(line => {
        const cleanLine = line.replace(/●|•|-|\*/, '').trim();
        if (cleanLine) {
          // Split by common delimiters
          const lineSkills = cleanLine.split(/[,;:]/)
            .map(skill => skill.trim())
            .filter(skill => skill && skill.length > 1 && skill.length < 50);
          
          // Handle categorized skills (e.g., "Programming Languages: Python, Java")
          if (cleanLine.includes(':')) {
            const parts = cleanLine.split(':');
            if (parts.length === 2) {
              const category = parts[0].trim();
              const skillsList = parts[1].split(',').map(s => s.trim()).filter(s => s);
              skills.push(...skillsList);
            }
          } else {
            skills.push(...lineSkills);
          }
        }
      });
      
      // Remove duplicates and clean up
      skills = [...new Set(skills)].filter(skill => 
        skill.length > 1 && 
        !skill.match(/^[●•\-\*\s]+$/) &&
        skill.length < 50
      );
    }
    
    // Extract Experience
    const experienceSection = extractSection(normalizedText, ['EXPERIENCE', 'WORK EXPERIENCE', 'EMPLOYMENT']);
    let experience: Array<{ title: string; company: string; startDate?: string; endDate?: string; description?: string }> = [];
    
    if (experienceSection) {
      // Split by company/position blocks (usually separated by blank lines or company names)
      const expBlocks = experienceSection.split(/\n\s*\n/).filter(block => block.trim());
      
      experience = expBlocks.map(block => {
        const lines = block.split('\n').filter(line => line.trim());
        if (lines.length === 0) return null;
        
        let title = '';
        let company = '';
        let dateRange = '';
        let description = '';
        
        // Parse the first line for company and title
        const firstLine = lines[0].trim();
        const commaIndex = firstLine.indexOf(',');
        
        if (commaIndex > -1) {
          const parts = firstLine.split(',');
          company = parts[0].trim();
          title = parts[1]?.trim() || '';
        } else {
          // Try to find title and company in first few lines
          const titleLine = lines.find(line => line.includes('-') || line.includes('–'));
          if (titleLine) {
            const parts = titleLine.split(/[-–]/);
            title = parts[1]?.trim() || '';
            company = parts[0]?.trim() || firstLine;
          } else {
            company = firstLine;
          }
        }
        
        // Look for dates
        const datePattern = /(january|february|march|april|may|june|july|august|september|october|november|december|\d{1,2}\/\d{1,2}\/?\d{2,4}|\d{4})/gi;
        const dateMatches = block.match(datePattern);
        if (dateMatches && dateMatches.length >= 2) {
          dateRange = `${dateMatches[0]} - ${dateMatches[dateMatches.length - 1]}`;
        }
        
        // Get description (bullet points and other details)
        const descLines = lines.slice(1).filter(line => {
          const trimmed = line.trim();
          return trimmed && !trimmed.match(/^(january|february|march|april|may|june|july|august|september|october|november|december)/i);
        });
        description = descLines.join(' ').replace(/●|•/g, '').trim();
        
        return title || company ? {
          title: title || 'Position',
          company: company || 'Company',
          startDate: dateRange.split(' - ')[0] || undefined,
          endDate: dateRange.split(' - ')[1] || undefined,
          description: description || undefined
        } : null;
      }).filter((exp): exp is NonNullable<typeof exp> => exp !== null);
    }
    
    // Extract Education
    const educationSection = extractSection(normalizedText, ['EDUCATION']);
    let education: Array<{ degree: string; institution: string; year?: string }> = [];
    
    if (educationSection) {
      const eduBlocks = educationSection.split(/\n\s*\n/).filter(block => block.trim());
      
      education = eduBlocks.map(block => {
        const lines = block.split('\n').filter(line => line.trim());
        if (lines.length === 0) return null;
        
        let institution = '';
        let degree = '';
        let year = '';
        
        // Parse institution and degree
        const firstLine = lines[0].trim();
        const commaIndex = firstLine.indexOf(',');
        
        if (commaIndex > -1) {
          institution = firstLine.substring(0, commaIndex).trim();
          const remainder = firstLine.substring(commaIndex + 1).trim();
          degree = remainder.split('-')[0]?.trim() || remainder;
        } else {
          institution = firstLine;
        }
        
        // Look for degree in subsequent lines
        if (!degree && lines.length > 1) {
          degree = lines[1].trim();
        }
        
        // Look for year
        const yearMatch = block.match(/\b(19|20)\d{2}\b/);
        if (yearMatch) {
          year = yearMatch[0];
        }
        
        return institution || degree ? {
          institution: institution || 'Institution',
          degree: degree || 'Degree',
          year: year || undefined
        } : null;
      }).filter((edu): edu is NonNullable<typeof edu> => edu !== null);
    }
    
    // Extract Projects
    const projectsSection = extractSection(normalizedText, ['PROJECTS', 'PORTFOLIO', 'PROJECT EXPERIENCE']);
    let projects: Array<{ name: string; description?: string; technologies?: string[] }> = [];
    
    if (projectsSection) {
      const projBlocks = projectsSection.split(/\n\s*\n/).filter(block => block.trim());
      
      projects = projBlocks.map(block => {
        const lines = block.split('\n').filter(line => line.trim());
        if (lines.length === 0) return null;
        
        const name = lines[0].trim().replace(/●|•|-/, '').trim();
        const description = lines.slice(1).join(' ').replace(/●|•/g, '').trim();
        
        // Extract technologies
        let technologies: string[] | undefined;
        const techMatch = description.match(/(?:technologies?|tools?|built with|using):?\s*([^.]+)/i);
        if (techMatch) {
          technologies = techMatch[1]
            .split(/[,;]/)
            .map(tech => tech.trim())
            .filter(tech => tech && tech.length < 30);
        }
        
        return name ? {
          name,
          description: description || undefined,
          technologies
        } : null;
      }).filter((proj): proj is NonNullable<typeof proj> => proj !== null);
    }
    
    return {
      summary: summary || bio,
      bio: bio || summary,
      experience,
      skills,
      education,
      projects
    };
  }
}