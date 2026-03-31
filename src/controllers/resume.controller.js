import fs from 'fs';
import logger from '../utils/logger.js';
import { extractText } from '../utils/textExtractor.js';
import { cleanText } from '../utils/textCleaner.js';
import { parseResumeAI } from '../services/aiParser.service.js';
import { fallbackParser } from '../services/fallbackParser.service.js';

export const parseResume = async (req, res, next) => {
    let filePath = null;

    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'No resume file uploaded.' });
        }

        filePath = req.file.path;
        const mimetype = req.file.mimetype;

        logger.info(`Processing resume: ${req.file.originalname}`);

        // 1. Extract + clean text
        const rawText = await extractText(filePath, mimetype);
        const text = cleanText(rawText);

        // 2. Call AI parser
        const aiData = await parseResumeAI(text);

        // 3. Call fallback parser
        const fallback = fallbackParser(text);

        // 4. MERGE results
        const finalData = {
            name: aiData.name || fallback.name,
            email: aiData.email || fallback.email,
            phone: aiData.phone || fallback.phone,
            location: aiData.location || fallback.location,
            skills: aiData.skills?.length ? aiData.skills : fallback.skills,
            experience: aiData.experience?.length ? aiData.experience : fallback.experience,
            education: aiData.education?.length ? aiData.education : fallback.education,
            projects: aiData.projects?.length ? aiData.projects : fallback.projects
        };

        // DEBUG LOGS
        console.log("TEXT:", text);
        console.log("AI DATA:", aiData);
        console.log("FALLBACK DATA:", fallback);
        console.log("FINAL DATA:", finalData);

        // FINAL RESPONSE
        return res.json({
            success: true,
            data: finalData
        });

    } catch (error) {
        logger.error('Parser controller error', { error: error.message });
        return res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
    } finally {
        if (filePath && fs.existsSync(filePath)) {
            fs.unlink(filePath, (err) => {
                if (err) logger.warn(`Failed to delete temp file: ${filePath}`);
            });
        }
    }
};
