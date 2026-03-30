/**
 * Cleans and normalizes raw text from raw extraction.
 * @param {string} text - Raw extracted text.
 * @returns {string} - Cleaned text.
 */
export const cleanText = (text) => {
    if (!text) return '';
    
    return text
        .replace(/\s+/g, ' ') // Step 2: Normalize spaces
        .replace(/Page \d+ of \d+/gi, '') // Step 2: Remove Page numbers
        .replace(/[-–—]{2,}/g, '') // Upgrade 2: Remove lines/decorations
        .replace(/\b(Resume|Curriculum Vitae|CV)\b/gi, '') // Upgrade 2: Remove headers
        .trim();
};
