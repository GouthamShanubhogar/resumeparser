import fs from 'fs';
import logger from '../utils/logger.js';
import { extractText } from '../utils/textExtractor.js';
import { cleanText } from '../utils/textCleaner.js';
import { parseResumeAI } from '../services/aiParser.service.js';
import { calculateScore } from '../services/score.service.js';

export const parseResume = async (req, res, next) => {
    let filePath = null;

    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'No resume file uploaded.' });
        }

        filePath = req.file.path;
        const mimetype = req.file.mimetype;

        logger.info(`Started parsing resume filename: ${req.file.originalname}`);

        // 2. Extract Text
        logger.info('Extracting text context');
        const rawText = await extractText(filePath, mimetype);

        if (!rawText || rawText.trim() === '') {
            return res.status(400).json({ success: false, error: 'Failed to extract text from the file. File might be image-based/scanned.' });
        }

        // 3. Clean Text
        logger.info('Cleaning raw text');
        const cleanedText = cleanText(rawText);

        // 4. Parse with AI (Fallbacks managed internally)
        logger.info('Parsing AI extraction');
        const parsedData = await parseResumeAI(cleanedText);

        // 6. Calculate Score
        logger.info('Calculating resume score');
        const score = calculateScore(parsedData);

        // 7. Format details matching Step 8
        const responseData = {
            success: true,
            data: {
                name: parsedData.name || null,
                skills: parsedData.skills || [],
                score: score
            }
        };

        return res.status(200).json(responseData);

    } catch (error) {
        // Step 9: Error Handling managed centrally
        next(error);
    } finally {
        // Cleanup file
        if (filePath && fs.existsSync(filePath)) {
            fs.unlink(filePath, (err) => {
                if (err) logger.warn(`Failed to safely delete temp upload file: ${filePath}`);
            });
        }
    }
};
