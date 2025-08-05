# Postman Testing Guide - CV Parsing & Portfolio System

## Setup Instructions

### 1. Environment Variables
Create a new environment in Postman with these variables:
```
BASE_URL: https://veteritech.onrender.com
TOKEN: [Your JWT token after login]
USER_ID: [Your user ID]
```

### 2. Authentication
First, get your JWT token by logging in:
- **POST** `{{BASE_URL}}/auth/login`
- Body: `{"email": "your-email@example.com", "password": "your-password"}`

Copy the token from the response and set it in your environment variable.

## Test Collection

### 1. Upload CV (Veterinarians Only)
**Request:**
- **Method**: POST
- **URL**: `{{BASE_URL}}/vet/upload-cv`
- **Headers**:
  ```
  Authorization: Bearer {{TOKEN}}
  ```
- **Body**: `form-data`
  ```
  cv: [Select PDF/DOC/DOCX/TXT file]
  ```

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
      "skills": [...],
      "certifications": [...],
      "achievements": [...]
    }
  }
}
```

### 2. Get Own Portfolio
**Request:**
- **Method**: GET
- **URL**: `{{BASE_URL}}/vet/portfolio`
- **Headers**:
  ```
  Authorization: Bearer {{TOKEN}}
  ```

**Expected Response:**
```json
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

### 3. Update Portfolio
**Request:**
- **Method**: PUT
- **URL**: `{{BASE_URL}}/vet/portfolio`
- **Headers**:
  ```
  Authorization: Bearer {{TOKEN}}
  Content-Type: application/json
  ```
- **Body** (raw JSON):
```json
{
  "summary": "Updated professional summary with 10+ years of experience",
  "bio": "Updated personal bio focusing on emergency medicine",
  "hourlyRate": 160,
  "availability": "Monday-Saturday, 8 AM-7 PM"
}
```

### 4. Get Public Portfolio (No Auth Required)
**Request:**
- **Method**: GET
- **URL**: `{{BASE_URL}}/vet/portfolio/{{USER_ID}}`
- **Headers**: None required

### 5. Delete Portfolio
**Request:**
- **Method**: DELETE
- **URL**: `{{BASE_URL}}/vet/portfolio`
- **Headers**:
  ```
  Authorization: Bearer {{TOKEN}}
  ```

## Sample CV Content for Testing

### Sample PDF/DOCX Content
Create a test CV with this content:

```
DR. SARAH JOHNSON
Veterinarian

PROFESSIONAL SUMMARY
Experienced veterinarian with 8+ years specializing in small animal surgery and emergency medicine. Passionate about providing high-quality care and building lasting relationships with pet owners.

EDUCATION
Doctor of Veterinary Medicine
University of Veterinary Medicine, 2015
GPA: 3.8/4.0
Specialized in small animal medicine and surgery

EXPERIENCE
Senior Veterinarian
Happy Paws Animal Clinic, 2020-Present
- Lead veterinarian for emergency cases
- Perform complex surgical procedures
- Reduced surgery complications by 30%
- Mentor junior veterinarians

Associate Veterinarian
City Animal Hospital, 2015-2020
- General practice and emergency care
- Implemented new patient care protocols
- Achieved 95% client satisfaction rating

SKILLS
- Surgical Procedures (Expert)
- Emergency Medicine (Advanced)
- Small Animal Surgery (Expert)
- Diagnostic Imaging (Advanced)
- Client Communication (Expert)

CERTIFICATIONS
Board Certified in Surgery
American College of Veterinary Surgeons, 2021
Credential ID: ACVS-12345

Emergency Medicine Certification
Veterinary Emergency and Critical Care Society, 2019

ACHIEVEMENTS
Veterinarian of the Year Award, 2022
Published research on surgical techniques, 2021
Member of American Veterinary Medical Association
```

## Test Scenarios

### Scenario 1: Complete CV Upload Flow
1. **Upload CV** → Should return parsed data
2. **Get Portfolio** → Should show created portfolio
3. **Update Portfolio** → Should update specific fields
4. **Get Portfolio Again** → Should show updated data

### Scenario 2: Error Handling
1. **Upload Invalid File** (e.g., image file)
   - Expected: 400 error with file type message
2. **Upload Without Auth**
   - Expected: 401 Unauthorized
3. **Get Portfolio Without Auth**
   - Expected: 401 Unauthorized

### Scenario 3: Public Access
1. **Get Public Portfolio** → Should work without token
2. **Get Non-existent Portfolio** → Should return 404

## Postman Collection JSON

```json
{
  "info": {
    "name": "CV Parsing & Portfolio API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "BASE_URL",
      "value": "https://veteritech.onrender.com"
    },
    {
      "key": "TOKEN",
      "value": ""
    },
    {
      "key": "USER_ID",
      "value": ""
    }
  ],
  "item": [
    {
      "name": "Upload CV",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{TOKEN}}"
          }
        ],
        "body": {
          "mode": "formdata",
          "formdata": [
            {
              "key": "cv",
              "type": "file",
              "src": []
            }
          ]
        },
        "url": {
          "raw": "{{BASE_URL}}/vet/upload-cv",
          "host": ["{{BASE_URL}}"],
          "path": ["vet", "upload-cv"]
        }
      }
    },
    {
      "name": "Get Own Portfolio",
      "request": {
        "method": "GET",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{TOKEN}}"
          }
        ],
        "url": {
          "raw": "{{BASE_URL}}/vet/portfolio",
          "host": ["{{BASE_URL}}"],
          "path": ["vet", "portfolio"]
        }
      }
    },
    {
      "name": "Update Portfolio",
      "request": {
        "method": "PUT",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{TOKEN}}"
          },
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"summary\": \"Updated professional summary\",\n  \"hourlyRate\": 160\n}"
        },
        "url": {
          "raw": "{{BASE_URL}}/vet/portfolio",
          "host": ["{{BASE_URL}}"],
          "path": ["vet", "portfolio"]
        }
      }
    },
    {
      "name": "Get Public Portfolio",
      "request": {
        "method": "GET",
        "url": {
          "raw": "{{BASE_URL}}/vet/portfolio/{{USER_ID}}",
          "host": ["{{BASE_URL}}"],
          "path": ["vet", "portfolio", "{{USER_ID}}"]
        }
      }
    },
    {
      "name": "Delete Portfolio",
      "request": {
        "method": "DELETE",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{TOKEN}}"
          }
        ],
        "url": {
          "raw": "{{BASE_URL}}/vet/portfolio",
          "host": ["{{BASE_URL}}"],
          "path": ["vet", "portfolio"]
        }
      }
    }
  ]
}
```

## Testing Checklist

### ✅ Pre-Testing Setup
- [ ] Environment variables configured
- [ ] JWT token obtained and set
- [ ] Test CV file prepared (PDF/DOCX)
- [ ] Postman collection imported

### ✅ Authentication Tests
- [ ] Login endpoint works
- [ ] Token is valid
- [ ] Unauthorized requests return 401

### ✅ CV Upload Tests
- [ ] Valid CV uploads successfully
- [ ] Parsed data is returned correctly
- [ ] File validation works (invalid files rejected)
- [ ] File size limits enforced

### ✅ Portfolio Management Tests
- [ ] Portfolio is created after CV upload
- [ ] Get portfolio returns correct data
- [ ] Update portfolio works
- [ ] Delete portfolio works
- [ ] Public portfolio access works

### ✅ Error Handling Tests
- [ ] Invalid file types rejected
- [ ] Missing authentication handled
- [ ] Non-existent portfolios return 404
- [ ] Server errors handled gracefully

## Common Issues & Solutions

### Issue: CORS Error
**Solution**: Ensure your backend CORS settings include your Postman origin

### Issue: File Upload Fails
**Solution**: Check file size (max 10MB) and format (PDF/DOC/DOCX/TXT)

### Issue: Authentication Fails
**Solution**: Verify JWT token is valid and not expired

### Issue: AI Parsing Fails
**Solution**: Check Gemini API key is set correctly in environment

## Expected Response Times
- **CV Upload**: 10-30 seconds (includes AI processing)
- **Get Portfolio**: 1-3 seconds
- **Update Portfolio**: 2-5 seconds
- **Delete Portfolio**: 2-5 seconds 