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

dotenv.config();

const app = express();

// ✅ CORS CONFIGURATION
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'https://veteritech.onrender.com',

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
  methods: "GET,POST,PUT,DELETE,OPTIONS",
  allowedHeaders: "Content-Type,Authorization,Origin",
}));

// ✅ Optional: Redundant CORS headers for safety (can skip OPTIONS errors)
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

// ✅ ERROR HANDLER
app.use(errorHandler);

// ✅ DATABASE CONNECTION AND SERVER START
const PORT = process.env.PORT || 5000;
sequelize.sync({ force: false }).then(() => {
  app.listen(PORT, () =>
    console.log(`✅ Server running on http://localhost:${PORT}`)
  );
}).catch(err => console.error('❌ DB Sync Error:', err));
