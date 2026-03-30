import fs from 'fs';
import logger from '../utils/logger.js';
import { extractText } from '../utils/textExtractor.js';
import { cleanText } from '../utils/textCleaner.js';
import { parseResumeAI } from '../services/aiParser.service.js';

export const parseResume = async (req, res, next) => {
    let filePath = null;

    try {
        // Step 10: Error Handling - Invalid file
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'No resume file uploaded.' });
        }

        filePath = req.file.path;
        const mimetype = req.file.mimetype;

        logger.info(`Processing resume: ${req.file.originalname}`);

        // Step 1: Text Extraction (Includes Step 7 log internally)
        const rawText = await extractText(filePath, mimetype);

        // Step 2 + Upgrade 2: Text Cleaning
        const cleanedText = cleanText(rawText);

        // Step 3-4 + Upgrades: AI Parsing with Hybrid Fallback
        const parsedData = await parseResumeAI(cleanedText);

        // Step 7: Debug Logging
        console.log("FINAL PARSED DATA:", parsedData);

        // Step 8: Validation (Basic check before return)
        if (!parsedData.name && !parsedData.email) {
            logger.warn('Parsing completed but critical fields (name/email) are missing.');
        }

        // Step 9: Final Response Structure
        return res.status(200).json({
            success: true,
            data: {
                name: parsedData.name,
                email: parsedData.email,
                phone: parsedData.phone,
                location: parsedData.location,
                skills: parsedData.skills,
                experience: parsedData.experience,
                education: parsedData.education
            }
        });

    } catch (error) {
        // Step 10: Server error
        logger.error('Parser controller error', { error: error.message });
        return res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
    } finally {
        // Cleanup temp file
        if (filePath && fs.existsSync(filePath)) {
            fs.unlink(filePath, (err) => {
                if (err) logger.warn(`Failed to delete temp file: ${filePath}`);
            });
        }
    }
};
