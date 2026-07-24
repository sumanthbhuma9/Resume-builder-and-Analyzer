import express from 'express';
import cors from 'cors';
import "dotenv/config";
import connectDB from '../server/configs/db.js';
import userRouter from '../server/routes/userRoutes.js';
import resumeRouter from '../server/routes/resumeRoutes.js';

const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cors());

// Middleware to ensure MongoDB is connected for every request
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        console.error("Database connection error in Vercel function:", err);
        res.status(500).json({ message: "Database connection failed" });
    }
});

// API Routes
app.use('/api/users', userRouter);
app.use('/api/resumes', resumeRouter);

app.get('/api', (req, res) => {
    res.json({ message: "Resume Builder API is running on Vercel" });
});

export default app;
