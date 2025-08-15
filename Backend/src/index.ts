import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import sequelize from './config/database';

import usersRoutes from './routes/userRoutes';
import authRoutes from './routes/authRoute';
import contactRoutes from './routes/contactRoute';
import productRoutes from './routes/productRoutes';
import blogRoutes from './routes/blogRoute';
import passport from 'passport';
import cors from 'cors';
import productClickRoutes from './routes/productClickRoute'
import statsRoute from './routes/statsRoute';
import { errorHandler } from './middleware/errorHandler';
import productRatingRoute from './routes/productRatingRoute';
import cartRoute from './routes/cartRoute';
import jobRoute from './routes/jobRoute';
import http from 'http';
import { Server, Socket } from 'socket.io';
import jwt, { JwtPayload as DefaultJwtPayload } from 'jsonwebtoken';
import ChatSession from './models/ChatSession';
import ChatMessage from './models/ChatMessage';
import Users from './models/user';
import { handleSocketFileUpload, validateFileType } from './utils/socketFileUpload';
import chatRoute from './routes/chatRoute';
import reportRoute from './routes/reportRoute';
import testimonyRoute from './routes/testimonyRoute';
import teamRoute from './routes/teamRoute';
import faqRoute from './routes/faqRoute';
import livestockRoute from './routes/livestockRoute';
import vetRatingRoute from './routes/vetRatingRoute';
import cvRoute from './routes/cv.routes';
import portfolioRoute from './routes/portfolioRoute';
import './models/associations';
import { migrateJobTable } from './utils/migrateJobTable';
import path from 'path';

interface JwtPayload extends DefaultJwtPayload {
  id: number;
  email: string;
  role: 'user' | 'admin' | 'farmer' | 'veterinarian';
}

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      JWT_SECRET: string;
    }
  }
}

dotenv.config();

const app = express();

// ✅ CORS CONFIGURATION
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'https://veteritech.onrender.com',
  'https://veteritech-dtjh.vercel.app',
  'https://veteritech-g88b.vercel.app',
  'https://veteritech-8drl.vercel.app',
  'https://veteritech-ixym.vercel.app'
];

// ✅ Dynamically validate allowed origins
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.error('Blocked by CORS:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: "GET,POST,PUT,DELETE,PATCH,OPTIONS",
  allowedHeaders: "Content-Type,Authorization,Origin",
}));

// ✅ Optional: Redundant CORS headers for safety (can skip OPTIONS errors)
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,PATCH,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// ✅ Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ✅ Initialize Passport
app.use(passport.initialize());

// ✅ API ROUTES
app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.use('/', contactRoutes);
app.use('/product', productRoutes);
app.use('/blog', blogRoutes);
app.use('/', productClickRoutes);
app.use('/', productRatingRoute);
app.use('/', cartRoute);
app.use('/jobs', jobRoute);
app.use('/stats', statsRoute);
app.use('/chat', chatRoute);
app.use('/reports', reportRoute);
app.use('/testimonies', testimonyRoute);
app.use('/team', teamRoute);
app.use('/faqs', faqRoute);
app.use('/livestock', livestockRoute);
app.use('/',vetRatingRoute);
app.use('/', cvRoute);
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
// ✅ ERROR HANDLER
app.use(errorHandler);

const server = http.createServer(app);
const io = new Server(server, { 
  cors: { origin: '*' },
  maxHttpBufferSize: 10 * 1024 * 1024 // 10MB for file uploads
});

// Socket.IO authentication middleware
io.use(async (socket: Socket, next: (err?: Error) => void) => {
  const token = socket.handshake.auth?.token as string | undefined;
  if (!token) return next(new Error('Authentication error'));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    (socket as any).user = decoded;
    next();
  } catch (err) {
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket: Socket) => {
  const user = (socket as any).user as JwtPayload | undefined;
  if (!user) return;

  // Online status update
  socket.on('joinChat', async ({ farmerId, veterinarianId }: { farmerId: number; veterinarianId: number }, callback?: (data: any) => void) => {
    
    let session = await ChatSession.findOne({ where: { farmerId, veterinarianId } });
    if (!session) {
      session = await ChatSession.create({ farmerId, veterinarianId });
    }
    // Join room
    const room = `chat-${session.id}`;
    socket.join(room);
    // Update online status
    if (user.role === 'farmer') {
      await session.update({ farmerOnline: true });
    } else if (user.role === 'veterinarian') {
      await session.update({ veterinarianOnline: true });
    }
    io.to(room).emit('userOnline', { farmerOnline: session.farmerOnline, veterinarianOnline: session.veterinarianOnline });
    // Send sessionId back to frontend
    if (typeof callback === 'function') {
      callback({ sessionId: session.id });
    }
  });

  // Handle sending text messages
  socket.on('chatMessage', async ({ sessionId, content }: { sessionId: number; content: string }) => {
    const session = await ChatSession.findByPk(sessionId);
    if (!session) return;
    let receiverId: number;
    if (user.id === session.farmerId) receiverId = session.veterinarianId;
    else if (user.id === session.veterinarianId) receiverId = session.farmerId;
    else return;
    
    // Save message
    const message = await ChatMessage.create({
      sessionId,
      senderId: user.id,
      receiverId,
      content,
      messageType: 'text',
      read: false,
    });
    
    // Update unread count
    if (user.id === session.farmerId) {
      await session.increment('veterinarianUnreadCount');
    } else {
      await session.increment('farmerUnreadCount');
    }
    
    // Emit to room
    io.to(`chat-${sessionId}`).emit('chatMessage', {
      id: message.id,
      sessionId,
      senderId: user.id,
      receiverId,
      content,
      messageType: 'text',
      createdAt: message.createdAt,
    });
  });

  // Handle photo upload
// --- In your server.ts file, inside the io.on('connection', ...) callback ---

// Handle photo upload
socket.on('chatPhoto', async ({ sessionId, fileData, caption }: { 
  sessionId: number; 
  // The type is changed to 'any' because what comes from the client isn't a true Node.js Buffer
  fileData: { buffer: any; originalname: string; mimetype: string; size: number };
  caption?: string;
}) => {
  try {
      const session = await ChatSession.findByPk(sessionId);
      if (!session) {
          console.error(`Upload failed: Session with ID ${sessionId} not found.`);
          return socket.emit('uploadError', { message: 'Chat session not found.' });
      }
      
      let receiverId: number;
      if (user.id === session.farmerId) {
          receiverId = session.veterinarianId;
      } else if (user.id === session.veterinarianId) {
          receiverId = session.farmerId;
      } else {
          return; // User is not part of this session
      }

      // Validate file type
      if (!validateFileType(fileData.mimetype, 'photo')) {
          return socket.emit('uploadError', { message: 'File must be an image' });
      }

      // ✅ FIX: Convert the incoming data into a true Node.js Buffer
      const nodeJsBuffer = Buffer.from(fileData.buffer);

      // ✅ FIX: Pass the corrected data (with the Node.js Buffer) to your upload handler
      const uploadResult = await handleSocketFileUpload(
          { ...fileData, buffer: nodeJsBuffer }, 
          'chat/photos'
      );
    
      // Save message to the database
      const message = await ChatMessage.create({
          sessionId,
          senderId: user.id,
          receiverId,
          content: caption || '', // Use an empty string if no caption
          messageType: 'photo',
          photo: uploadResult.url,
          fileName: fileData.originalname,
          fileSize: fileData.size,
          read: false,
      });

      // Update unread count for the receiver
      if (user.id === session.farmerId) {
          await session.increment('veterinarianUnreadCount');
      } else {
          await session.increment('farmerUnreadCount');
      }

      // ✅ FIX: Emit the 'chatPhoto' event so the client handles it as a photo
      io.to(`chat-${sessionId}`).emit('chatPhoto', {
          id: message.id,
          sessionId,
          senderId: user.id,
          receiverId,
          content: message.content,
          messageType: 'photo',
          photo: uploadResult.url,
          fileName: message.fileName,
          fileSize: message.fileSize,
          createdAt: message.createdAt,
      });
  } catch (error: any) {
      // Provide better logging on the server and a clearer error to the client
      console.error("SERVER ERROR: Chat Photo Upload Failed:", error); 
      socket.emit('uploadError', { 
          message: `File upload failed: ${error.message || 'Server error'}`
      });
  }
});

  // Handle file upload
  socket.on('chatFile', async ({ sessionId, fileData, caption }: { 
    sessionId: number; 
    fileData: { buffer: Buffer; originalname: string; mimetype: string; size: number };
    caption?: string;
  }) => {
    try {
      const session = await ChatSession.findByPk(sessionId);
      if (!session) return;
      
      let receiverId: number;
      if (user.id === session.farmerId) receiverId = session.veterinarianId;
      else if (user.id === session.veterinarianId) receiverId = session.farmerId;
      else return;

      // Validate file type
      if (!validateFileType(fileData.mimetype, 'file')) {
        socket.emit('uploadError', { message: 'File type not allowed' });
        return;
      }

      // Upload file
      const uploadResult = await handleSocketFileUpload(fileData, 'chat/files');
      
      // Save message
      const message = await ChatMessage.create({
        sessionId,
        senderId: user.id,
        receiverId,
        content: caption || fileData.originalname,
        messageType: 'file',
        file: uploadResult.url,
        fileName: uploadResult.fileName,
        fileSize: uploadResult.fileSize,
        read: false,
      });

      // Update unread count
      if (user.id === session.farmerId) {
        await session.increment('veterinarianUnreadCount');
      } else {
        await session.increment('farmerUnreadCount');
      }

      // Emit to room
      io.to(`chat-${sessionId}`).emit('chatMessage', {
        id: message.id,
        sessionId,
        senderId: user.id,
        receiverId,
        content: caption || fileData.originalname,
        messageType: 'file',
        file: uploadResult.url,
        fileName: uploadResult.fileName,
        fileSize: uploadResult.fileSize,
        createdAt: message.createdAt,
      });
    } catch (error) {
      socket.emit('uploadError', { 
        message: error instanceof Error ? error.message : 'Upload failed' 
      });
    }
  });

  // Typing indicator
  socket.on('typing', ({ sessionId }: { sessionId: number }) => {
    socket.to(`chat-${sessionId}`).emit('typing', { userId: user.id });
  });
  socket.on('stopTyping', ({ sessionId }: { sessionId: number }) => {
    socket.to(`chat-${sessionId}`).emit('stopTyping', { userId: user.id });
  });

  // Mark messages as read
  socket.on('markRead', async ({ sessionId }: { sessionId: number }) => {
    const session = await ChatSession.findByPk(sessionId);
    if (!session) return;
    if (user.id === session.farmerId) {
      await ChatMessage.update({ read: true }, { where: { sessionId, receiverId: user.id } });
      await session.update({ farmerUnreadCount: 0 });
    } else if (user.id === session.veterinarianId) {
      await ChatMessage.update({ read: true }, { where: { sessionId, receiverId: user.id } });
      await session.update({ veterinarianUnreadCount: 0 });
    }
  });

  // Edit message
  socket.on('editMessage', async ({ messageId, content }: { messageId: number; content: string }) => {
    try {
      const message = await ChatMessage.findByPk(messageId);
      if (!message) {
        socket.emit('editError', { message: 'Message not found' });
        return;
      }

      // Check if user is the sender
      if (message.senderId !== user.id) {
        socket.emit('editError', { message: 'You can only edit your own messages' });
        return;
      }

      // Update message
      await message.update({
        content: content.trim(),
        updatedAt: new Date()
      });

      // Emit to room
      io.to(`chat-${message.sessionId}`).emit('messageEdited', {
        id: message.id,
        content: message.content,
        updatedAt: message.updatedAt,
        isEdited: true
      });
    } catch (error) {
      socket.emit('editError', { 
        message: error instanceof Error ? error.message : 'Edit failed' 
      });
    }
  });

  // Delete message
  socket.on('deleteMessage', async ({ messageId }: { messageId: number }) => {
    try {
      const message = await ChatMessage.findByPk(messageId);
      if (!message) {
        socket.emit('deleteError', { message: 'Message not found' });
        return;
      }

      // Check if user is the sender
      if (message.senderId !== user.id) {
        socket.emit('deleteError', { message: 'You can only delete your own messages' });
        return;
      }

      const sessionId = message.sessionId;
      
      // Delete message
      await message.destroy();

      // Emit to room
      io.to(`chat-${sessionId}`).emit('messageDeleted', {
        id: messageId
      });
    } catch (error) {
      socket.emit('deleteError', { 
        message: error instanceof Error ? error.message : 'Delete failed' 
      });
    }
  });

  // Clear chat session
  socket.on('clearChat', async ({ sessionId }: { sessionId: number }) => {
    try {
      const session = await ChatSession.findByPk(sessionId);
      if (!session) {
        socket.emit('clearError', { message: 'Session not found' });
        return;
      }

      // Check if user has access to this session
      if (user.id !== session.farmerId && user.id !== session.veterinarianId) {
        socket.emit('clearError', { message: 'Not authorized to clear this chat' });
        return;
      }

      // Delete all messages in the session
      await ChatMessage.destroy({
        where: { sessionId }
      });

      // Reset unread counts
      await session.update({
        farmerUnreadCount: 0,
        veterinarianUnreadCount: 0
      });

      // Emit to room
      io.to(`chat-${sessionId}`).emit('chatCleared', {
        sessionId
      });
    } catch (error) {
      socket.emit('clearError', { 
        message: error instanceof Error ? error.message : 'Clear failed' 
      });
    }
  });

  // Handle disconnect (update last seen and online status)
  socket.on('disconnect', async () => {
    // Find all sessions for this user
    const sessions = await ChatSession.findAll({
      where: user.role === 'farmer' ? { farmerId: user.id } : { veterinarianId: user.id }
    });
    for (const session of sessions) {
      if (user.role === 'farmer') {
        await session.update({ farmerOnline: false, farmerLastSeen: new Date() });
      } else if (user.role === 'veterinarian') {
        await session.update({ veterinarianOnline: false, veterinarianLastSeen: new Date() });
      }
      io.to(`chat-${session.id}`).emit('userOnline', { farmerOnline: session.farmerOnline, veterinarianOnline: session.veterinarianOnline });
    }
  });
});

// ✅ DATABASE CONNECTION AND SERVER START
const PORT = process.env.PORT || 5000;
const shouldAlterJobs = process.env.RUN_JOB_ALTER === 'true';
const syncPromise = shouldAlterJobs ? migrateJobTable() : sequelize.sync({ force: false });

syncPromise
  .then(() => {
    server.listen(PORT, () =>
      console.log(`✅ Server running on http://localhost:${PORT}`)
    );
  })
  .catch(err => console.error('❌ DB Sync Error:', err));
