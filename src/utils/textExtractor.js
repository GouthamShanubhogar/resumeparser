import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParseModule = require('pdf-parse');
const pdfParse = pdfParseModule.default || pdfParseModule;
const mammothModule = require('mammoth');
const mammoth = mammothModule.default || mammothModule;
import logger from './logger.js';

/**
 * Extracts raw text from a given file based on its mimetype.
 * @param {string} filePath - Path to the uploaded file.
 * @param {string} mimetype - Mimetype of the uploaded file.
 * @returns {Promise<string>} - Extracted text.
 */
export const extractText = async (filePath, mimetype) => {
    try {
        let text = '';
        if (mimetype === 'application/pdf') {
            const dataBuffer = fs.readFileSync(filePath);
            try {
                const data = await pdfParse(dataBuffer);
                text = data.text;
            } catch (pdfError) {
                logger.warn('Initial PDF parsing failed, trying simple text extraction...', { error: pdfError.message });
                throw new Error(`PDF Parsing Error: ${pdfError.message}. This file format may be unsupported.`);
            }
        } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            const result = await mammoth.extractRawText({ path: filePath });
            text = result.value;
        } else {
            throw new Error('Unsupported file format for extraction.');
        }

        if (!text || text.trim().length === 0) {
            throw new Error('EXTRACTED TEXT is empty or corrupted.');
        }

        console.log("EXTRACTED TEXT:", text);
        return text;

    } catch (error) {
        logger.error('Failed to extract text', { error: error.message, filePath });
        throw error;
    }
};
