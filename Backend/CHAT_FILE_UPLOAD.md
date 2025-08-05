# Chat File Upload Feature

## Overview
The chat system now supports photo and file uploads through Socket.IO, allowing users to share images and documents in real-time conversations.

## Socket.IO Events

### Text Messages
- **Event**: `chatMessage`
- **Data**: `{ sessionId: number, content: string }`

### Photo Upload
- **Event**: `chatPhoto`
- **Data**: `{ sessionId: number, fileData: FileData, caption?: string }`

### File Upload
- **Event**: `chatFile`
- **Data**: `{ sessionId: number, fileData: FileData, caption?: string }`

### Error Handling
- **Event**: `uploadError`
- **Data**: `{ message: string }`

## FileData Interface
```typescript
interface FileData {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}
```

## Message Types

### Text Message
```javascript
{
  id: 1,
  sessionId: 123,
  senderId: 456,
  receiverId: 789,
  content: "Hello, how are you?",
  messageType: "text",
  createdAt: "2024-01-01T00:00:00.000Z"
}
```

### Photo Message
```javascript
{
  id: 2,
  sessionId: 123,
  senderId: 456,
  receiverId: 789,
  content: "Check out this photo",
  messageType: "photo",
  photo: "https://res.cloudinary.com/.../chat/photos/...",
  createdAt: "2024-01-01T00:00:00.000Z"
}
```

### File Message
```javascript
{
  id: 3,
  sessionId: 123,
  senderId: 456,
  receiverId: 789,
  content: "Document.pdf",
  messageType: "file",
  file: "https://res.cloudinary.com/.../chat/files/...",
  fileName: "Document.pdf",
  fileSize: 1024000,
  createdAt: "2024-01-01T00:00:00.000Z"
}
```

## Frontend Implementation

### Socket.IO Client Setup
```javascript
import { io } from 'socket.io-client';

const socket = io('https://your-backend-url.com', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

### Sending Text Messages
```javascript
socket.emit('chatMessage', {
  sessionId: 123,
  content: 'Hello, how are you?'
});
```

### Sending Photos
```javascript
const sendPhoto = async (sessionId, file, caption) => {
  // Convert file to buffer
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  
  const fileData = {
    buffer,
    originalname: file.name,
    mimetype: file.type,
    size: file.size
  };

  socket.emit('chatPhoto', {
    sessionId,
    fileData,
    caption
  });
};

// Usage
const fileInput = document.getElementById('photo-input');
fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    sendPhoto(123, file, 'Check out this photo!');
  }
});
```

### Sending Files
```javascript
const sendFile = async (sessionId, file, caption) => {
  // Convert file to buffer
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  
  const fileData = {
    buffer,
    originalname: file.name,
    mimetype: file.type,
    size: file.size
  };

  socket.emit('chatFile', {
    sessionId,
    fileData,
    caption
  });
};

// Usage
const fileInput = document.getElementById('file-input');
fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    sendFile(123, file, 'Here is the document');
  }
});
```

### Receiving Messages
```javascript
socket.on('chatMessage', (message) => {
  console.log('New message:', message);
  
  switch (message.messageType) {
    case 'text':
      displayTextMessage(message);
      break;
    case 'photo':
      displayPhotoMessage(message);
      break;
    case 'file':
      displayFileMessage(message);
      break;
  }
});
```

### Error Handling
```javascript
socket.on('uploadError', (error) => {
  console.error('Upload error:', error.message);
  // Show error to user
  showNotification(error.message, 'error');
});
```

## File Requirements

### Photo Upload
- **File types**: Images only (JPEG, PNG, GIF, WebP)
- **Max size**: 10MB
- **Storage**: `chat/photos/` folder on Cloudinary

### File Upload
- **File types**: 
  - PDF documents
  - Word documents (.doc, .docx)
  - Text files (.txt)
  - Images (JPEG, PNG, GIF, WebP)
- **Max size**: 10MB
- **Storage**: `chat/files/` folder on Cloudinary

## React Example Component

```jsx
import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const ChatComponent = ({ sessionId, token }) => {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    const newSocket = io('https://your-backend-url.com', {
      auth: { token }
    });

    newSocket.on('chatMessage', (message) => {
      setMessages(prev => [...prev, message]);
    });

    newSocket.on('uploadError', (error) => {
      alert(error.message);
    });

    setSocket(newSocket);

    return () => newSocket.close();
  }, [token]);

  const sendTextMessage = () => {
    if (inputText.trim() && socket) {
      socket.emit('chatMessage', {
        sessionId,
        content: inputText
      });
      setInputText('');
    }
  };

  const sendPhoto = async (file) => {
    if (!socket) return;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    socket.emit('chatPhoto', {
      sessionId,
      fileData: {
        buffer,
        originalname: file.name,
        mimetype: file.type,
        size: file.size
      },
      caption: 'Photo'
    });
  };

  const sendFile = async (file) => {
    if (!socket) return;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    socket.emit('chatFile', {
      sessionId,
      fileData: {
        buffer,
        originalname: file.name,
        mimetype: file.type,
        size: file.size
      },
      caption: file.name
    });
  };

  const renderMessage = (message) => {
    switch (message.messageType) {
      case 'text':
        return <div className="text-message">{message.content}</div>;
      case 'photo':
        return (
          <div className="photo-message">
            <img src={message.photo} alt={message.content} />
            <p>{message.content}</p>
          </div>
        );
      case 'file':
        return (
          <div className="file-message">
            <a href={message.file} target="_blank" rel="noopener noreferrer">
              📎 {message.fileName} ({(message.fileSize / 1024).toFixed(1)} KB)
            </a>
            <p>{message.content}</p>
          </div>
        );
      default:
        return <div className="text-message">{message.content}</div>;
    }
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map((message) => (
          <div key={message.id} className="message">
            {renderMessage(message)}
          </div>
        ))}
      </div>
      
      <div className="input-area">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendTextMessage()}
          placeholder="Type a message..."
        />
        
        <input
          type="file"
          accept="image/*"
          onChange={(e) => e.target.files[0] && sendPhoto(e.target.files[0])}
        />
        
        <input
          type="file"
          accept=".pdf,.doc,.docx,.txt,image/*"
          onChange={(e) => e.target.files[0] && sendFile(e.target.files[0])}
        />
        
        <button onClick={sendTextMessage}>Send</button>
      </div>
    </div>
  );
};

export default ChatComponent;
```

## Security Notes
- Only authenticated users can send messages
- File uploads are validated for type and size
- All files are stored securely on Cloudinary
- Users can only send messages to their chat sessions
- File size limit prevents abuse

## Performance Considerations
- Files are uploaded directly to Cloudinary via Socket.IO
- No server storage required
- Real-time delivery to all participants in the chat room
- Automatic cleanup of temporary buffers after upload 