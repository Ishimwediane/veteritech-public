import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import sequelize from './config/database';

import usersRoutes from './routes/userRoutes';
import authRoutes from './routes/authRoute';
import contactRoutes from './routes/contactRoute';
import productRoutes from './routes/productRoutes';
import blogRoutes from './routes/blogRoute';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();
const app = express();

// ✅ CORS Configuration (secure + flexible)
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'https://veteritech.vercel.app', // Replace with your real frontend domain
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ✅ Preflight requests (for OPTIONS method)
app.options('*', cors());

// ✅ Middleware for parsing requests
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ✅ Routes
app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.use('/', contactRoutes);
app.use('/product', productRoutes);
app.use('/', blogRoutes);

// ✅ Error handler
app.use(errorHandler);

// ✅ Server + DB sync
const PORT = process.env.PORT || 5000;

sequelize.sync({ force: false }) // NEVER use force: true in production
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Failed to sync database:', err);
  });
