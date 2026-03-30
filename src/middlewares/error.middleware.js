import logger from '../utils/logger.js';
import multer from 'multer';

const errorHandler = (err, req, res, next) => {
    logger.error('Unhandled Error caught in Error Handler', { message: err.message, stack: err.stack });

    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                error: 'File size limit exceeded. Maximum size is 5MB.'
            });
        }
    }

    if (err.message === 'INVALID_FILE_TYPE') {
        return res.status(400).json({
            success: false,
            error: 'Invalid file format. Only PDF and DOCX are allowed.'
        });
    }

    // Default error
    return res.status(500).json({
        success: false,
        error: 'An internal server error occurred processing the request.',
        details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
};

export default errorHandler;
