/**
 * Cleans extracted raw text to maximize parsing accuracy
 * 1. Remove extra spaces
 * 2. Normalize newlines
 * 3. Trim text
 * 4. Remove common header/footer noises
 * 
 * @param {string} rawText 
 * @returns {string} cleaned text
 */
export const cleanText = (rawText) => {
    if (!rawText) return '';

    let cleanedText = rawText;

    // Remove noise: Page x of y headers/footers
    cleanedText = cleanedText.replace(/Page\s+\d+\s+of\s+\d+/ig, '');
    
    // Normalize newlines (convert \r\n to \n, remove 3+ consecutive newlines)
    cleanedText = cleanedText.replace(/\r\n/g, '\n');
    cleanedText = cleanedText.replace(/\n{3,}/g, '\n\n');

    // Remove extra spaces (convert 2+ spaces to 1)
    cleanedText = cleanedText.replace(/[ \t]{2,}/g, ' ');

    // Trim text
    cleanedText = cleanedText.trim();

    return cleanedText;
};
