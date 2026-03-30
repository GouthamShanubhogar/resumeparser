import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import resumeRoutes from './routes/resume.routes.js';
import errorHandler from './middlewares/error.middleware.js';
import logger from './utils/logger.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Setup Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static UI for testing
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, '../public')));

// Setup API Routes
app.use('/api', resumeRoutes);

// General 404
app.use((req, res, next) => {
    res.status(404).json({ success: false, error: 'API route not found' });
});

// Attach Centralized Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
    logger.info(`Resume Parser microservice is running on http://localhost:${PORT}`);
});
