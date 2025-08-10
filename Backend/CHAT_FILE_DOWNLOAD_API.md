# Chat File Download API

This document describes the new file download endpoints for the chat system.

## Endpoints

### 1. Get File Information
**GET** `/chat/download/:messageId`

Returns file information without triggering a download.

**Response:**
```json
{
  "success": true,
  "file": {
    "url": "https://cloudinary.com/...",
    "fileName": "document.pdf",
    "fileSize": 1024000,
    "contentType": "application/pdf"
  }
}
```

### 2. Direct Download
**GET** `/chat/download/:messageId/direct`

Redirects to the file URL for direct download in the browser.

**Response:** Redirects to the file URL

### 3. Enhanced Download
**GET** `/chat/download/:messageId/enhanced`

Redirects to the file URL with proper download headers set.

**Response:** Redirects to the file URL with Content-Disposition header

### 4. Proxy Download
**GET** `/chat/download/:messageId/proxy`

Fetches the file from Cloudinary and serves it directly through the server.

**Response:** File content with proper headers

### 5. Cloudinary Direct Download
**GET** `/chat/download/:messageId/cloudinary`

Redirects to Cloudinary with download flags for direct device download.

**Response:** Redirects to Cloudinary download URL

## Usage Examples

### Frontend Implementation

```javascript
// Get file info first
const getFileInfo = async (messageId) => {
  const response = await fetch(`/chat/download/${messageId}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  const data = await response.json();
  return data.file;
};

// Trigger download
const downloadFile = async (messageId) => {
  // Option 1: Direct download
  window.open(`/chat/download/${messageId}/direct`, '_blank');
  
  // Option 2: Enhanced download
  window.open(`/chat/download/${messageId}/enhanced`, '_blank');
  
  // Option 3: Proxy download (recommended for Cloudinary files)
  window.open(`/chat/download/${messageId}/proxy`, '_blank');
  
  // Option 4: Cloudinary direct download (best for device download)
  window.open(`/chat/download/${messageId}/cloudinary`, '_blank');
  
  // Option 5: Programmatic download
  const fileInfo = await getFileInfo(messageId);
  const link = document.createElement('a');
  link.href = fileInfo.url;
  link.download = fileInfo.fileName;
  link.click();
};
```

### React Component Example

```jsx
import React from 'react';

const FileMessage = ({ message }) => {
  const handleDownload = () => {
    // Direct download
    window.open(`/chat/download/${message.id}/direct`, '_blank');
  };

  const handleDownloadWithInfo = async () => {
    try {
      const response = await fetch(`/chat/download/${message.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      
      if (data.success) {
        // Create download link
        const link = document.createElement('a');
        link.href = data.file.url;
        link.download = data.file.fileName;
        link.click();
      }
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  return (
    <div className="file-message">
      <div className="file-info">
        <span className="file-name">{message.fileName}</span>
        <span className="file-size">{formatFileSize(message.fileSize)}</span>
      </div>
      <button onClick={handleDownload}>Download</button>
      <button onClick={handleDownloadWithInfo}>Download with Info</button>
    </div>
  );
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
```

## Security Features

1. **Authentication Required:** All endpoints require a valid JWT token
2. **Authorization Check:** Users can only download files from chat sessions they participate in
3. **File Type Validation:** Only allowed file types can be uploaded and downloaded
4. **File Size Limits:** Files are limited to 10MB maximum

## Error Responses

```json
{
  "success": false,
  "message": "Error description"
}
```

Common error messages:
- `"Invalid message id"` - Invalid message ID format
- `"File not found or access denied"` - File doesn't exist or user lacks access
- `"Internal error downloading file"` - Server error

## Supported File Types

- **Documents:** PDF, DOC, DOCX, TXT
- **Images:** JPEG, PNG, GIF, WebP

## Notes

- Files are stored in Cloudinary and accessed via secure URLs
- The system automatically determines content type based on file extension
- File downloads are logged for security purposes
- All endpoints support CORS for cross-origin requests
