import express from 'express';
import cors from 'cors';
import "dotenv/config";
import dns from 'dns';

// Force IPv4 resolution (Fixes ETIMEDOUT issues on Render with Node 17+)
dns.setDefaultResultOrder('ipv4first');
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import connectDB from './configs/db.js';
import userRouter from './routes/userRoutes.js';
import resumeRouter from './routes/resumeRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Database Connection
await connectDB();

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cors());

// API Routes
app.use('/api/users', userRouter);
app.use('/api/resumes', resumeRouter);

// Serve Frontend in Production Mode or when client/dist exists
const clientBuildPath = path.join(__dirname, '../client/dist');

if (fs.existsSync(clientBuildPath)) {
    app.use(express.static(clientBuildPath));
    app.get('*', (req, res) => {
        res.sendFile(path.join(clientBuildPath, 'index.html'));
    });
} else {
    app.get('/', (req, res) => {
        res.send("Server is live...");
    });
}

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});