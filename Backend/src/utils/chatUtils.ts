import ChatMessage from '../models/ChatMessage';
import ChatSession from '../models/ChatSession';
import { generateSignedUrl, generateDownloadUrl, extractPublicIdFromUrl, getSecureUrl } from './cloudinaryUtils';

export interface FileDownloadInfo {
  url: string;
  fileName: string;
  fileSize?: number;
  contentType: string;
}

export const getFileDownloadInfo = async (
  messageId: number,
  userId: number
): Promise<FileDownloadInfo | null> => {
  try {
    // Find the message with its associated session
    const message = await ChatMessage.findByPk(messageId, {
      include: [
        { model: ChatSession, as: "session", required: true }
      ]
    });

    if (!message) {
      console.log('Message not found for ID:', messageId);
      return null;
    }

    // Check if message contains a file
    if (message.messageType !== 'file' || !message.file) {
      console.log('Message does not contain a file:', message.messageType, message.file);
      return null;
    }

    // Check if user has access to this chat session
    const session = message.session;
    if (!session) {
      console.log('Session not found for message:', messageId);
      return null;
    }

    if (userId !== session.farmerId && userId !== session.veterinarianId) {
      console.log('User access denied:', { userId, farmerId: session.farmerId, veterinarianId: session.veterinarianId });
      return null;
    }

    // Determine content type based on file extension
    const getContentType = (fileName: string): string => {
      const extension = fileName.split('.').pop()?.toLowerCase();
      switch (extension) {
        case 'pdf':
          return 'application/pdf';
        case 'doc':
          return 'application/msword';
        case 'docx':
          return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        case 'txt':
          return 'text/plain';
        case 'jpg':
        case 'jpeg':
          return 'image/jpeg';
        case 'png':
          return 'image/png';
        case 'gif':
          return 'image/gif';
        case 'webp':
          return 'image/webp';
        default:
          return 'application/octet-stream';
      }
    };

    // Generate download URL for direct download
    const publicId = extractPublicIdFromUrl(message.file);
    const downloadUrl = publicId ? generateDownloadUrl(publicId, message.fileName || 'download') : getSecureUrl(message.file);

    return {
      url: downloadUrl || message.file,
      fileName: message.fileName || 'download',
      fileSize: message.fileSize,
      contentType: getContentType(message.fileName || '')
    };
  } catch (error) {
    console.error('Error getting file download info:', error);
    return null;
  }
};

export const validateFileAccess = async (
  messageId: number,
  userId: number
): Promise<boolean> => {
  try {
    const message = await ChatMessage.findByPk(messageId, {
      include: [
        { model: ChatSession, as: "session", required: true }
      ]
    });

    if (!message) {
      return false;
    }

    const session = message.session;
    return session && (userId === session.farmerId || userId === session.veterinarianId);
  } catch (error) {
    console.error('Error validating file access:', error);
    return false;
  }
};
