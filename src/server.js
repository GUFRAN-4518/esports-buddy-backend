import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import connnectDB from './db/connectDB.js';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';


const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100, 
  message: 'Too many requests from this IP, please try again later.'
});

import authRoutes from './routes/authRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import postRoutes from './routes/postRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import userRoutes from './routes/userRoutes.js';
import statRoutes from './routes/statRoutes.js';

dotenv.config();

connnectDB();

const app = express();

app.set('trust proxy', 1);

app.use(cors({
    origin: ['http://localhost:5173','https://esports-buddy.vercel.app'],
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.get('/api/ping', (req, res) => {
  res.status(200).json({ message: 'Server is awake!' });
});
app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stats', statRoutes);


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));