# CV Download and Upload Prevention Features

## Overview
This update adds new functionality to the CV system:
1. **Download CV endpoints** - Users can download their CV files
2. **Upload prevention** - Users can only have one CV at a time
3. **Better error handling** - Clear messages when users try to upload multiple CVs

## New Features

### 🔒 **Single CV Per User**
- Users can only upload **one CV** at a time
- If a user tries to upload a second CV, they get a clear error message
- Users must delete their existing CV before uploading a new one

### 📥 **Download CV Endpoints**
- Users can download their CV files directly
- Downloads redirect to the Cloudinary URL
- Secure access - only CV owners can download their files

## New API Endpoints

### 1. Download My CV
```
GET /my-cv/download
Authorization: Bearer <token>
```

**Response:** Redirects to the CV file for download

**Error Responses:**
```json
{
  "success": false,
  "message": "No CV found for this user. Please upload your CV first."
}
```

### 2. Download Specific CV
```
GET /cv/:id/download
Authorization: Bearer <token>
```

**Response:** Redirects to the CV file for download

**Error Responses:**
```json
{
  "success": false,
  "message": "CV not found or you do not have permission to download it"
}
```

## Updated Endpoints

### Upload CV (Updated)
```
POST /upload-ai
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "cv": [file]
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "CV uploaded, parsed with Gemini AI, and saved successfully",
  "data": {
    "id": 9,
    "userId": 17,
    "fileUrl": "https://res.cloudinary.com/...",
    "parsedData": { ... },
    "createdAt": "2025-08-07T17:15:10.794Z",
    "updatedAt": "2025-08-07T17:15:10.794Z"
  }
}
```

**Error Response (if CV already exists):**
```json
{
  "success": false,
  "message": "You already have a CV uploaded. Please update your existing CV or delete it first before uploading a new one.",
  "data": {
    "existingCV": {
      "id": 8,
      "fileUrl": "https://res.cloudinary.com/...",
      "createdAt": "2025-08-07T16:30:00.000Z",
      "updatedAt": "2025-08-07T16:30:00.000Z"
    }
  }
}
```

## Complete CV Endpoints List

### 📤 **Upload & Management**
- `POST /upload-ai` - Upload CV with AI parsing (one per user)
- `PUT /cv/:id` - Update CV data
- `DELETE /cv/:id` - Delete CV

### 📥 **Download**
- `GET /my-cv/download` - Download your own CV
- `GET /cv/:id/download` - Download specific CV (owner only)

### 👀 **View**
- `GET /my-cv` - Get your own CV data
- `GET /cv/:id` - Get specific CV (public)
- `GET /user/:userId/cv` - Get user's CV (public)
- `GET /my-cvs` - Get all your CVs

## Business Logic

### Upload Prevention
1. **Check Existing CV**: Before upload, system checks if user already has a CV
2. **Clear Error Message**: If CV exists, returns helpful message with existing CV details
3. **User Guidance**: Suggests user to update or delete existing CV first

### Download Security
1. **Authentication Required**: All download endpoints require authentication
2. **Owner Only**: Users can only download their own CVs
3. **File Validation**: Checks if file URL exists before redirecting

## Example Usage Scenarios

### Scenario 1: First Time Upload
1. User uploads CV → Success
2. CV is parsed and saved
3. User can download, view, or update

### Scenario 2: Second Upload Attempt
1. User tries to upload another CV
2. System returns error with existing CV details
3. User must delete existing CV first

### Scenario 3: Download CV
1. User calls `/my-cv/download`
2. System redirects to Cloudinary URL
3. Browser downloads the CV file

## Error Handling

### Upload Errors
- **400**: CV already exists
- **400**: No file provided
- **401**: Unauthorized
- **500**: Processing error

### Download Errors
- **401**: Unauthorized
- **404**: CV not found
- **404**: File not found

## Benefits

1. **Data Integrity**: Prevents duplicate CVs per user
2. **User Experience**: Clear error messages guide users
3. **File Access**: Easy download functionality
4. **Security**: Only CV owners can download their files
5. **Storage Efficiency**: Reduces unnecessary file storage

## Implementation Notes

- Uses Cloudinary redirects for downloads
- Maintains existing CV parsing functionality
- Preserves all existing endpoints
- Adds comprehensive error handling
- Includes helpful user guidance messages





