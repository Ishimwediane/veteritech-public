# CV Parsing & Portfolio System Guide

## Overview
Veterinarians can upload their CV/resume to automatically create a professional portfolio using Google's Gemini AI.

## API Endpoints

### Upload CV
- **POST** `/vet/upload-cv`
- **Auth**: Required (Veterinarians only)
- **Body**: `multipart/form-data` with CV file

### Get Portfolio
- **GET** `/vet/portfolio` (own portfolio)
- **GET** `/vet/portfolio/:userId` (public view)

### Update/Delete
- **PUT** `/vet/portfolio` (update)
- **DELETE** `/vet/portfolio` (delete)

## Supported File Types
- PDF, DOC, DOCX, TXT (max 10MB)

## Extracted Information
- Professional summary/bio
- Years of experience
- Specializations
- Education history
- Work experience
- Skills with proficiency levels
- Certifications
- Achievements/awards

## Frontend Example

```javascript
// Upload CV
const formData = new FormData();
formData.append('cv', file);

const response = await fetch('/vet/upload-cv', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: formData
});

// Get Portfolio
const portfolio = await fetch('/vet/portfolio', {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

## Database Tables
- `VetPortfolios` - Main portfolio data
- `VetEducation` - Education history
- `VetExperience` - Work experience
- `VetSkills` - Skills and proficiencies
- `VetCertifications` - Professional certifications
- `VetAchievements` - Awards and achievements

## Benefits
- AI-powered CV parsing
- Enhanced vet profiles
- Better farmer-vet matching
- Professional credential verification
- Automated portfolio creation 