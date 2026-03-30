import logger from '../utils/logger.js';

// Expanded Skill Normalization Map (Upgrade 4)
const SKILL_MAP = {
  "reactjs": "React",
  "react.js": "React",
  "node": "Node.js",
  "nodejs": "Node.js",
  "js": "JavaScript",
  "html5": "HTML",
  "css3": "CSS"
};

/**
 * Robust Name Heuristic (Requirement fix)
 * - Skips contact info and role titles
 * - Handles ALL CAPS, Mixed-Case, and Initials (e.g. GOUTHAM SHANUBHOGAR, Goutham S.)
 */
const extractName = (text) => {
    const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
    const headerLines = lines.slice(0, 8); // Usually name is at top

    for (const line of headerLines) {
        // Skip common non-name headers
        if (line.match(/@|\+|phone|email|location|address|resume|cv|summary|objective/i)) continue;
        
        // Accept uppercase/mixed-case with 1-4 words
        // Patterns: GOUTHAM SHANUBHOGAR, Goutham S., Goutham Shanubhogar
        if (/^([A-Z][a-zA-Z\.]+(\s[A-Z][a-zA-Z\.]+)+)$/.test(line) || 
            /^([A-Z]{2,}(\s[A-Z]{2,})+)$/.test(line)) {
            return line;
        }
    }
    
    // Last resort: Just take the first meaningful non-contact line if no match
    return headerLines.find(l => !l.match(/@|\+|phone|email/i)) || null;
};

/**
 * Email extraction (Requirement 4)
 */
const extractEmail = (text) => {
    return text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || null;
};

/**
 * Phone extraction (Requirement 4)
 */
const extractPhone = (text) => {
    return text.match(/\+?\d[\d\s-]{8,12}\d/)?.[0] || null;
};

/**
 * Education Extraction (Requirement 2 - Expanded)
 */
const extractEducation = (text) => {
    const educationMatches = text.match(
        /(B\.?E|B\.?Tech|M\.?Tech|BCA|MCA|Bachelor|Master|Degree|University|College|School|Diploma)[^,\n]*/gi
    );
    return educationMatches ? [...new Set(educationMatches.map(e => e.trim()))] : [];
};

/**
 * Experience Extraction (Requirement 1 - Flexible Duration)
 */
const extractExperience = (text) => {
    const experienceSection = text.split(/experience/i)[1] || text;
    
    // Pattern: ([Role]) at ([Company]) ([Duration])
    const expRegex = /([A-Za-z ]+)\s+at\s+([A-Za-z0-9 &]+)\s*\(?((\d{4}|[A-Za-z]{3}\s\d{4}).*?(\d{4}|Present|Current))\)?/gi;
    const matches = experienceSection.matchAll(expRegex);
    const experience = [];
    
    for (const match of matches) {
        experience.push({
            role: match[1].trim(),
            company: match[2].trim(),
            duration: match[3].trim()
        });
    }

    return experience;
};

/**
 * Location Extraction (Requirement 5)
 */
const extractLocation = (text) => {
    const locationMatch = text.match(
        /(Bangalore|Karnataka|India|Hyderabad|Chennai|Delhi|Mumbai|Pune)/i
    );
    return locationMatch ? locationMatch[0] : null;
};

/**
 * Skills matching (Step 6)
 */
const extractSkills = (text) => {
    const textLower = text.toLowerCase();
    const commonSkills = [
        'React', 'Node.js', 'Python', 'Java', 'SQL', 'JavaScript', 'HTML', 'CSS',
        'TypeScript', 'AWS', 'Docker', 'Kubernetes', 'Express', 'PostgreSQL', 'Go'
    ];
    
    const foundSkills = new Set();
    
    commonSkills.forEach(skill => {
        const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        if (regex.test(textLower)) {
            foundSkills.add(skill);
        }
    });

    Object.keys(SKILL_MAP).forEach(alias => {
        const regex = new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        if (regex.test(textLower)) {
            foundSkills.add(SKILL_MAP[alias]);
        }
    });

    return Array.from(foundSkills);
};

export const parseResumeFallback = (text) => {
    logger.info('Performing upgraded fallback parsing (Emergency Phase)...');
    
    return {
        name: extractName(text),
        email: extractEmail(text),
        phone: extractPhone(text),
        location: extractLocation(text),
        skills: extractSkills(text),
        experience: extractExperience(text),
        education: extractEducation(text)
    };
};
