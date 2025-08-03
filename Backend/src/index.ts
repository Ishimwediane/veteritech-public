import express from 'express';
import dotenv from 'dotenv';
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
import chatRoute from './routes/chatRoute';
import reportRoute from './routes/reportRoute';
import testimonyRoute from './routes/testimonyRoute';
import teamRoute from './routes/teamRoute';
import faqRoute from './routes/faqRoute';
import livestockRoute from './routes/livestockRoute';
import vetRatingRoute from './routes/vetRatingRoute';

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
  'https://veteritech-g88b.vercel.app'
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

// ✅ ERROR HANDLER
app.use(errorHandler);

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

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

  // Handle sending messages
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
      createdAt: message.createdAt,
    });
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
sequelize.sync({ force: false }).then(() => {
  server.listen(PORT, () =>
    console.log(`✅ Server running on http://localhost:${PORT}`)
  );
}).catch(err => console.error('❌ DB Sync Error:', err));
