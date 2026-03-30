import express from 'express';
import upload from '../middlewares/upload.middleware.js';
import { parseResume } from '../controllers/resume.controller.js';

const router = express.Router();

router.post('/parse-resume', upload.single('resume'), parseResume);

export default router;
