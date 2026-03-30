/**
 * Calculate the resume score out of 100 based on parsed data.
 * Weights:
 * Skills (30)
 * Experience (30)
 * Education (20)
 * Contact info (20)
 */
export const calculateScore = (parsedData) => {
    if (!parsedData) return 0;

    let score = 0;

    // Contact Info (max 20) -> 10 for email, 10 for phone
    if (parsedData.email) score += 10;
    if (parsedData.phone) score += 10;

    // Education (max 20) -> If any education is listed, give 20.
    if (Array.isArray(parsedData.education) && parsedData.education.length > 0) {
        score += 20;
    }

    // Skills (max 30) -> 6 points per skill, max 30 (5+ skills)
    if (Array.isArray(parsedData.skills)) {
        const skillScore = Math.min(parsedData.skills.length * 6, 30);
        score += skillScore;
    }

    // Experience (max 30) -> 10 points per experience entry, max 30 (3+ entries)
    if (Array.isArray(parsedData.experience)) {
        const expScore = Math.min(parsedData.experience.length * 10, 30);
        score += expScore;
    }

    return score;
};
