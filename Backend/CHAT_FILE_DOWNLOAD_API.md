# Chat API Documentation

This document describes the chat system endpoints including file downloads, message management, and chat session operations.

## Endpoints

### Chat Session Management

#### Get All Chat Sessions
**GET** `/chat/sessions`

Returns all chat sessions for the authenticated user.

#### Get Messages in Session
**GET** `/chat/sessions/:sessionId/messages`

Returns all messages in a specific chat session.

#### Mark Messages as Read
**POST** `/chat/sessions/:sessionId/markRead`

Marks all messages in a session as read.

#### Clear Chat Session
**DELETE** `/chat/sessions/:sessionId/clear`

Deletes all messages in a chat session.

**Response:**
```json
{
  "success": true,
  "message": "Chat cleared successfully"
}
```

### Message Management

#### Edit Message
**PUT** `/chat/messages/:messageId`

Edits a specific message.

**Request Body:**
```json
{
  "content": "Updated message content"
}
```

**Response:**
```json
{
  "success": true,
  "message": {
    "id": 123,
    "content": "Updated message content",
    "updatedAt": "2024-01-15T10:30:00.000Z",
    "isEdited": true
  }
}
```

#### Delete Message
**DELETE** `/chat/messages/:messageId`

Deletes a specific message.

**Response:**
```json
{
  "success": true,
  "message": "Message deleted successfully"
}
```

### File Download Endpoints

#### 1. Get File Information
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

Redirects to Cloudinary with attachment flag for direct device download.

**Response:** Redirects to Cloudinary download URL with `fl_attachment` flag

## Socket.IO Events

### Real-time Message Events

#### Edit Message
```javascript
// Emit edit message event
socket.emit('editMessage', { messageId: 123, content: 'Updated content' });

// Listen for edit success
socket.on('messageEdited', (data) => {
  console.log('Message edited:', data);
  // Update UI with edited message
});

// Listen for edit errors
socket.on('editError', (error) => {
  console.error('Edit failed:', error.message);
});
```

#### Delete Message
```javascript
// Emit delete message event
socket.emit('deleteMessage', { messageId: 123 });

// Listen for delete success
socket.on('messageDeleted', (data) => {
  console.log('Message deleted:', data);
  // Remove message from UI
});

// Listen for delete errors
socket.on('deleteError', (error) => {
  console.error('Delete failed:', error.message);
});
```

#### Clear Chat
```javascript
// Emit clear chat event
socket.emit('clearChat', { sessionId: 456 });

// Listen for clear success
socket.on('chatCleared', (data) => {
  console.log('Chat cleared:', data);
  // Clear all messages from UI
});

// Listen for clear errors
socket.on('clearError', (error) => {
  console.error('Clear failed:', error.message);
});
```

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

### React Component Examples

#### File Message Component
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
```

#### Chat Message Component with Edit/Delete
```jsx
import React, { useState } from 'react';

const ChatMessage = ({ message, currentUserId, socket }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const isOwnMessage = message.senderId === currentUserId;

  const handleEdit = () => {
    if (isEditing) {
      // Save edit
      socket.emit('editMessage', { messageId: message.id, content: editContent });
      setIsEditing(false);
    } else {
      // Start editing
      setIsEditing(true);
      setEditContent(message.content);
    }
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      socket.emit('deleteMessage', { messageId: message.id });
    }
  };

  const handleClearChat = () => {
    if (window.confirm('Are you sure you want to clear all messages in this chat?')) {
      socket.emit('clearChat', { sessionId: message.sessionId });
    }
  };

  return (
    <div className={`message ${isOwnMessage ? 'own-message' : 'other-message'}`}>
      {isEditing ? (
        <div className="edit-form">
          <input
            type="text"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleEdit()}
          />
          <button onClick={handleEdit}>Save</button>
          <button onClick={() => setIsEditing(false)}>Cancel</button>
        </div>
      ) : (
        <>
          <div className="message-content">
            {message.content}
            {message.isEdited && <span className="edited-indicator">(edited)</span>}
          </div>
          {isOwnMessage && (
            <div className="message-actions">
              <button onClick={handleEdit}>Edit</button>
              <button onClick={handleDelete}>Delete</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Chat header with clear button
const ChatHeader = ({ sessionId, socket }) => {
  const handleClearChat = () => {
    if (window.confirm('Are you sure you want to clear all messages in this chat?')) {
      socket.emit('clearChat', { sessionId });
    }
  };

  return (
    <div className="chat-header">
      <h3>Chat</h3>
      <button onClick={handleClearChat} className="clear-chat-btn">
        Clear Chat
      </button>
    </div>
  );
};
```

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

- **Documents:** PDF, DOC, DOCX, TXT, CSV
- **Spreadsheets:** XLS, XLSX
- **Presentations:** PPT, PPTX
- **Images:** JPEG, PNG, GIF, WebP
- **Archives:** ZIP, RAR
- **All file types support direct download with original filenames**

## Notes

- Files are stored in Cloudinary and accessed via secure URLs
- The system automatically determines content type based on file extension
- File downloads are logged for security purposes
- All endpoints support CORS for cross-origin requests
- Files are uploaded with `fl_attachment` flag for direct download functionality
- Original filenames are preserved in download URLs
