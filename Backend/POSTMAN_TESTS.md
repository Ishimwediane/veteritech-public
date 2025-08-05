# Postman Testing - CV Parsing System

## Quick Setup

### 1. Environment Variables
```
BASE_URL: https://veteritech.onrender.com
TOKEN: [Your JWT token]
```

### 2. Get Token First
**POST** `{{BASE_URL}}/auth/login`
```json
{
  "email": "your-email@example.com",
  "password": "your-password"
}
```

## Test Endpoints

### 1. Upload CV
**POST** `{{BASE_URL}}/vet/upload-cv`
- **Headers**: `Authorization: Bearer {{TOKEN}}`
- **Body**: `form-data`
  - Key: `cv`, Type: `File`, Value: [Select PDF/DOCX file]

**Expected Response:**
```json
{
  "success": true,
  "message": "CV uploaded and parsed successfully",
  "data": {
    "portfolioId": 1,
    "cvUrl": "https://res.cloudinary.com/...",
    "parsedData": {
      "summary": "Experienced veterinarian...",
      "yearsOfExperience": 8,
      "specializations": ["Small Animal Surgery"],
      "education": [...],
      "experience": [...],
      "skills": [...]
    }
  }
}
```

### 2. Get Portfolio
**GET** `{{BASE_URL}}/vet/portfolio`
- **Headers**: `Authorization: Bearer {{TOKEN}}`

### 3. Update Portfolio
**PUT** `{{BASE_URL}}/vet/portfolio`
- **Headers**: 
  - `Authorization: Bearer {{TOKEN}}`
  - `Content-Type: application/json`
- **Body**:
```json
{
  "summary": "Updated summary",
  "hourlyRate": 160
}
```

### 4. Get Public Portfolio
**GET** `{{BASE_URL}}/vet/portfolio/123`
- **Headers**: None required

### 5. Delete Portfolio
**DELETE** `{{BASE_URL}}/vet/portfolio`
- **Headers**: `Authorization: Bearer {{TOKEN}}`

## Sample Test CV Content
Create a test file with this content:
```
DR. SARAH JOHNSON - Veterinarian

PROFESSIONAL SUMMARY
Experienced veterinarian with 8+ years specializing in small animal surgery.

EDUCATION
Doctor of Veterinary Medicine, University of Veterinary Medicine, 2015

EXPERIENCE
Senior Veterinarian, Happy Paws Clinic, 2020-Present
- Lead emergency cases
- Perform surgical procedures

SKILLS
- Surgical Procedures (Expert)
- Emergency Medicine (Advanced)

CERTIFICATIONS
Board Certified in Surgery, American College of Veterinary Surgeons, 2021
```

## Test Flow
1. Upload CV → Check parsed data
2. Get Portfolio → Verify data saved
3. Update Portfolio → Test modifications
4. Get Public Portfolio → Test public access
5. Delete Portfolio → Test cleanup

## Common Issues
- **CORS Error**: Check backend CORS settings
- **File Upload Fails**: Check file size (max 10MB) and format
- **Auth Error**: Verify JWT token is valid
- **AI Parsing Fails**: Check Gemini API key 