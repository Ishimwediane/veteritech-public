import express from 'express';
import dotenv from 'dotenv';
import sequelize from './config/database';
import usersRoutes from './routes/userRoutes';
import authRoutes from './routes/authRoute';

import { errorHandler } from './middleware/errorHandler';


dotenv.config();
const app = express();

//Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));


// Routes

app.use('/auth', authRoutes);
app.use('/users', usersRoutes);

// Error handling middleware
app.use(errorHandler);



const PORT = process.env.PORT || 5000;
sequelize.sync({force:true}).then(() => {
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});