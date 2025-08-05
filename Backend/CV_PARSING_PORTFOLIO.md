# CV Parsing & Portfolio System

## Overview
The CV parsing and portfolio system allows veterinarians to upload their CV/resume and automatically extract professional information using Google's Gemini AI. This creates a comprehensive portfolio that enhances their profile on the platform.

## Features

### 🤖 **AI-Powered CV Parsing**
- **Gemini AI Integration**: Uses Google's Gemini Pro model for intelligent CV analysis
- **Multi-Format Support**: PDF, DOC, DOCX, and TXT files
- **Automatic Text Extraction**: Extracts text from various document formats
- **Structured Data Output**: Converts unstructured CV text into organized JSON data

### 📊 **Extracted Information**
- **Professional Summary/Bio**: Career highlights and personal statement
- **Years of Experience**: Total veterinary experience
- **Specializations**: Veterinary specializations (Surgery, Emergency Medicine, etc.)
- **Languages**: Languages spoken
- **Availability**: Work schedule and availability
- **Hourly Rate**: Pricing information
- **Education**: Degrees, institutions, graduation years, GPA
- **Experience**: Job history with titles, companies, dates, achievements
- **Skills**: Technical, clinical, and specialization skills with proficiency levels
- **Certifications**: Professional certifications with dates and credential IDs
- **Achievements**: Awards, publications, research, and memberships

## API Endpoints

### Upload and Parse CV
- **POST** `/vet/upload-cv`
- **Authentication**: Required (Veterinarians only)
- **Content-Type**: `multipart/form-data`

**Request Body:**
```javascript
{
  "cv": [File] // PDF, DOC, DOCX, or TXT file (max 10MB)
}
```

**Response:**
```javascript
{
  "success": true,
  "message": "CV uploaded and parsed successfully",
  "data": {
    "portfolioId": 1,
    "cvUrl": "https://res.cloudinary.com/.../vet-cvs/...",
    "parsedData": {
      "summary": "Experienced veterinarian with 8+ years...",
      "yearsOfExperience": 8,
      "specializations": ["Small Animal Surgery", "Emergency Medicine"],
      "education": [...],
      "experience": [...],
      "skills": [...],
      "certifications": [...],
      "achievements": [...]
    }
  }
}
```

### Get Portfolio (Own)
- **GET** `/vet/portfolio`
- **Authentication**: Required (Veterinarians only)

**Response:**
```javascript
{
  "success": true,
  "message": "Portfolio retrieved successfully",
  "data": {
    "portfolio": {
      "id": 1,
      "userId": 123,
      "summary": "Professional summary...",
      "bio": "Personal bio...",
      "yearsOfExperience": 8,
      "specializations": ["Small Animal Surgery"],
      "languages": ["English", "Spanish"],
      "availability": "Monday-Friday, 9 AM-6 PM",
      "hourlyRate": 150,
      "education": [...],
      "experience": [...],
      "skills": [...],
      "certifications": [...],
      "achievements": [...]
    }
  }
}
```

### Update Portfolio
- **PUT** `/vet/portfolio`
- **Authentication**: Required (Veterinarians only)

**Request Body:**
```javascript
{
  "summary": "Updated professional summary",
  "bio": "Updated personal bio",
  "hourlyRate": 160,
  "availability": "Monday-Saturday, 8 AM-7 PM"
}
```

### Delete Portfolio
- **DELETE** `/vet/portfolio`
- **Authentication**: Required (Veterinarians only)

### Get Vet Portfolio (Public)
- **GET** `/vet/portfolio/:userId`
- **Authentication**: Not required (Public endpoint)

## Database Schema

### VetPortfolio
```sql
CREATE TABLE VetPortfolios (
  id INT PRIMARY KEY,
  userId INT UNIQUE REFERENCES Users(id),
  summary TEXT,
  bio TEXT,
  yearsOfExperience INT,
  specializations TEXT[],
  languages TEXT[],
  availability TEXT,
  hourlyRate DECIMAL(10,2),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### VetEducation
```sql
CREATE TABLE VetEducations (
  id INT PRIMARY KEY,
  portfolioId INT REFERENCES VetPortfolios(id),
  degree VARCHAR(255),
  institution VARCHAR(255),
  graduationYear INT,
  gpa DECIMAL(3,2),
  description TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### VetExperience
```sql
CREATE TABLE VetExperiences (
  id INT PRIMARY KEY,
  portfolioId INT REFERENCES VetPortfolios(id),
  title VARCHAR(255),
  company VARCHAR(255),
  startDate DATE,
  endDate DATE,
  current BOOLEAN,
  description TEXT,
  achievements TEXT[],
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### VetSkills
```sql
CREATE TABLE VetSkills (
  id INT PRIMARY KEY,
  portfolioId INT REFERENCES VetPortfolios(id),
  skillName VARCHAR(255),
  category ENUM('Technical', 'Clinical', 'Specialization'),
  proficiencyLevel ENUM('Beginner', 'Intermediate', 'Advanced', 'Expert'),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### VetCertifications
```sql
CREATE TABLE VetCertifications (
  id INT PRIMARY KEY,
  portfolioId INT REFERENCES VetPortfolios(id),
  name VARCHAR(255),
  issuingOrganization VARCHAR(255),
  issueDate DATE,
  expiryDate DATE,
  credentialId VARCHAR(255),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### VetAchievements
```sql
CREATE TABLE VetAchievements (
  id INT PRIMARY KEY,
  portfolioId INT REFERENCES VetPortfolios(id),
  title VARCHAR(255),
  description TEXT,
  year INT,
  category ENUM('Award', 'Publication', 'Research', 'Membership'),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

## Frontend Implementation

### Upload CV
```javascript
const uploadCV = async (file) => {
  const formData = new FormData();
  formData.append('cv', file);

  const response = await fetch('/vet/upload-cv', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });

  const result = await response.json();
  return result;
};

// Usage
const fileInput = document.getElementById('cv-input');
fileInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (file) {
    try {
      const result = await uploadCV(file);
      console.log('CV parsed:', result.data.parsedData);
    } catch (error) {
      console.error('Upload failed:', error);
    }
  }
});
```

### Get Portfolio
```javascript
const getPortfolio = async () => {
  const response = await fetch('/vet/portfolio', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const result = await response.json();
  return result.data.portfolio;
};
```

### Update Portfolio
```javascript
const updatePortfolio = async (updateData) => {
  const response = await fetch('/vet/portfolio', {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updateData)
  });

  const result = await response.json();
  return result;
};
```

## React Component Example

```jsx
import React, { useState, useEffect } from 'react';

const PortfolioManager = () => {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(false);

  const uploadCV = async (file) => {
    setLoading(true);
    const formData = new FormData();
    formData.append('cv', file);

    try {
      const response = await fetch('/vet/upload-cv', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const result = await response.json();
      if (result.success) {
        setPortfolio(result.data.parsedData);
        alert('CV uploaded and parsed successfully!');
      }
    } catch (error) {
      alert('Upload failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderPortfolio = () => {
    if (!portfolio) return <p>No portfolio found. Upload your CV to get started.</p>;

    return (
      <div className="portfolio">
        <h2>Professional Portfolio</h2>
        
        <section>
          <h3>Summary</h3>
          <p>{portfolio.summary}</p>
        </section>

        <section>
          <h3>Experience</h3>
          <p>{portfolio.yearsOfExperience} years of experience</p>
        </section>

        <section>
          <h3>Specializations</h3>
          <ul>
            {portfolio.specializations?.map((spec, index) => (
              <li key={index}>{spec}</li>
            ))}
          </ul>
        </section>

        <section>
          <h3>Education</h3>
          {portfolio.education?.map((edu, index) => (
            <div key={index}>
              <h4>{edu.degree}</h4>
              <p>{edu.institution} - {edu.graduationYear}</p>
            </div>
          ))}
        </section>

        <section>
          <h3>Skills</h3>
          {portfolio.skills?.map((skill, index) => (
            <div key={index}>
              <span>{skill.skillName}</span>
              <span className="badge">{skill.proficiencyLevel}</span>
            </div>
          ))}
        </section>
      </div>
    );
  };

  return (
    <div className="portfolio-manager">
      <h1>Portfolio Manager</h1>
      
      <div className="upload-section">
        <h3>Upload CV</h3>
        <input
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          onChange={(e) => e.target.files[0] && uploadCV(e.target.files[0])}
          disabled={loading}
        />
        {loading && <p>Processing CV...</p>}
      </div>

      {renderPortfolio()}
    </div>
  );
};

export default PortfolioManager;
```

## File Requirements

### Supported Formats
- **PDF**: `application/pdf`
- **DOC**: `application/msword`
- **DOCX**: `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
- **TXT**: `text/plain`

### File Limits
- **Max Size**: 10MB
- **Storage**: Cloudinary `vet-cvs/` folder

## Error Handling

### File Upload Errors
```javascript
{
  "success": false,
  "message": "CV must be a PDF, DOC, DOCX, or TXT file"
}
```

### Parsing Errors
```javascript
{
  "success": false,
  "message": "Failed to extract text from CV",
  "error": "PDF extraction failed: Invalid PDF format"
}
```

### AI Processing Errors
```javascript
{
  "success": false,
  "message": "Failed to process CV",
  "error": "CV parsing failed: Invalid JSON response from AI"
}
```

## Security Features

- **Authentication Required**: Only authenticated veterinarians can upload CVs
- **File Validation**: Strict file type and size validation
- **AI Rate Limiting**: Built-in rate limiting for Gemini API calls
- **Data Validation**: Comprehensive validation of extracted data
- **Secure Storage**: Files stored securely on Cloudinary

## Benefits

1. **Enhanced Profiles**: Rich, detailed professional portfolios
2. **Better Matching**: AI-powered vet-farmer matching based on skills
3. **Trust Building**: Professional credentials and experience verification
4. **Time Saving**: Automatic data extraction from existing CVs
5. **Consistency**: Standardized portfolio format across the platform
6. **Professional Development**: Track continuing education and achievements

## Dependencies

```json
{
  "@google/generative-ai": "^0.2.0",
  "pdf-parse": "^1.1.1",
  "mammoth": "^1.6.0",
  "multer": "^1.4.5-lts.1"
}
``` 