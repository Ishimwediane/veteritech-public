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

app.use(cors({
  origin: 'http://localhost:3000', // Change this to your frontend URL
  credentials: true, // Set to true if you use cookies or auth headers
}));
app.options('*', cors());

app.use(passport.initialize());

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.use('/', contactRoutes);
app.use('/product', productRoutes);
app.use('/', blogRoutes); 


// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
sequelize.sync({ force: false }) // or remove force option in production
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('Failed to sync database:', err);
  });
