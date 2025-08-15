# User Report File Upload Feature

## Overview
The user reporting system now supports photo and file uploads to provide better evidence when reporting users.

## API Endpoints

### Report a User with Files
- **POST** `/users/:id/report` or `/users/report`
- **Authentication**: Required
- **Content-Type**: `multipart/form-data`

### Request Body
```javascript
{
  "reportedUserId": "123",           // Required: ID of the user being reported
  "reason": "Inappropriate behavior", // Required: Reason for the report
  "description": "Detailed description of the incident", // Optional: Additional details
  "photo": [File],                   // Optional: Image file (max 10MB)
  "file": [File]                     // Optional: Document file (max 10MB)
}
```

### File Requirements

#### Photo Upload
- **Field name**: `photo`
- **File types**: Images only (JPEG, PNG, GIF, etc.)
- **Max size**: 10MB
- **Max count**: 1 file

#### File Upload
- **Field name**: `file`
- **File types**: 
  - PDF documents
  - Word documents (.doc, .docx)
  - Text files (.txt)
  - Images (JPEG, PNG, GIF)
- **Max size**: 10MB
- **Max count**: 1 file

### Response
```javascript
{
  "success": true,
  "message": "Report submitted.",
  "data": {
    "report": {
      "id": 1,
      "reporterId": 456,
      "reportedUserId": 123,
      "reason": "Inappropriate behavior",
      "description": "Detailed description of the incident",
      "photo": "https://res.cloudinary.com/.../user-reports/photos/...",
      "file": "https://res.cloudinary.com/.../user-reports/files/...",
      "status": "pending",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

## Frontend Implementation Example

### Using FormData
```javascript
const reportUser = async (userId, reason, description, photoFile, documentFile) => {
  const formData = new FormData();
  formData.append('reportedUserId', userId);
  formData.append('reason', reason);
  formData.append('description', description);
  
  if (photoFile) {
    formData.append('photo', photoFile);
  }
  
  if (documentFile) {
    formData.append('file', documentFile);
  }

  const response = await fetch('/users/report', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });

  return response.json();
};
```

### Using Axios
```javascript
const reportUser = async (userId, reason, description, photoFile, documentFile) => {
  const formData = new FormData();
  formData.append('reportedUserId', userId);
  formData.append('reason', reason);
  formData.append('description', description);
  
  if (photoFile) {
    formData.append('photo', photoFile);
  }
  
  if (documentFile) {
    formData.append('file', documentFile);
  }

  const response = await axios.post('/users/report', formData, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'multipart/form-data'
    }
  });

  return response.data;
};
```

## Error Handling

### File Size Exceeded
```javascript
{
  "success": false,
  "message": "File size too large. Maximum size is 10MB"
}
```

### Invalid File Type
```javascript
{
  "success": false,
  "message": "Photo must be an image file"
}
```

### Upload Failed
```javascript
{
  "success": false,
  "message": "Failed to upload photo."
}
```

## Admin View
Admins can view all reports including uploaded files through the existing `/admin/userreports` endpoint, which now includes the `photo` and `file` fields in the response.

## Storage
Files are uploaded to Cloudinary in the following folders:
- Photos: `user-reports/photos/`
- Files: `user-reports/files/`

## Security Notes
- Only authenticated users can submit reports
- Users cannot report themselves
- File uploads are validated for type and size
- All files are stored securely on Cloudinary 