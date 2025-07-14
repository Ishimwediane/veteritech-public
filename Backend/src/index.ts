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
import { errorHandler } from './middleware/errorHandler';

dotenv.config();
const app = express();

// ✅ CORS Config
const allowedOrigins = [
  'http://localhost:3000',
  'https://veteritech.onrender.com',
];

// ✅ Allow Origins Dynamically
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
}));

// ✅ Extra Safety: Force Headers Globally
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// ✅ Initialize Passport
app.use(passport.initialize());

// ✅ Middlewares
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ✅ Routes
app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.use('/', contactRoutes);
app.use('/product', productRoutes);
app.use('/', blogRoutes);

// ✅ Error Handler
app.use(errorHandler);

// ✅ Database + Server start
const PORT = process.env.PORT || 5000;
sequelize.sync({ force: false }).then(() => {
  app.listen(PORT, () =>
    console.log(`✅ Server running on port ${PORT}`)
  );
}).catch(err => console.error('DB Sync Error:', err));
