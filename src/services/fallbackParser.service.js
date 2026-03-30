import logger from '../utils/logger.js';

// Robust predefined list of normalized skills as requested
const COMMON_SKILLS = [
  'javascript', 'typescript', 'react', 'react native', 'angular', 'vue.js', 'vue',
  'node.js', 'node', 'express', 'nestjs', 'python', 'django', 'flask', 'fastapi',
  'java', 'spring boot', 'c#', '.net', 'asp.net', 'c++', 'go', 'golang', 'ruby', 'ruby on rails',
  'php', 'laravel', 'symfony', 'html', 'html5', 'css', 'css3', 'sass', 'less', 'tailwind', 'bootstrap',
  'sql', 'mysql', 'postgresql', 'postgres', 'sqlite', 'mongodb', 'mongoose', 'redis', 'cassandra', 'elasticsearch',
  'aws', 'amazon web services', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'k8s', 'terraform', 'ansible',
  'ci/cd', 'jenkins', 'github actions', 'gitlab ci', 'circleci',
  'git', 'github', 'gitlab', 'bitbucket',
  'agile', 'scrum', 'kanban', 'jira', 'confluence', 'trello',
  'rest', 'graphql', 'grpc', 'websocket', 'microservices', 'serverless',
  'linux', 'unix', 'bash', 'shell scripting',
  'machine learning', 'ml', 'artificial intelligence', 'ai', 'data science', 'pandas', 'numpy', 'tensorflow', 'pytorch'
];

export const normalizeSkill = (skill) => {
    const lowercaseSkill = skill.toLowerCase().trim();
    // Special normalizations
    if (['reactjs', 'react.js'].includes(lowercaseSkill)) return 'React';
    if (['node', 'nodejs'].includes(lowercaseSkill)) return 'Node.js';
    if (['vue', 'vuejs'].includes(lowercaseSkill)) return 'Vue.js';
    if (['postgres'].includes(lowercaseSkill)) return 'PostgreSQL';
    if (['js'].includes(lowercaseSkill)) return 'JavaScript';
    if (['ts'].includes(lowercaseSkill)) return 'TypeScript';
    if (['golang'].includes(lowercaseSkill)) return 'Go';
    if (['aws', 'amazon web services'].includes(lowercaseSkill)) return 'AWS';
    if (['gcp', 'google cloud platform'].includes(lowercaseSkill)) return 'GCP';
    
    // Capitalize naturally for other skills
    return skill.trim().replace(/\b\w/g, l => l.toUpperCase());
};

const extractEmail = (text) => {
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const match = text.match(emailRegex);
    return match ? match[0] : null;
};

const extractPhone = (text) => {
    // Basic phone extraction capable of catching formats like: (123) 456-7890, 123-456-7890, +1 123 456 7890
    const phoneRegex = /(\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/;
    const match = text.match(phoneRegex);
    return match ? match[0] : null;
};

const extractSkills = (text) => {
    const textLower = text.toLowerCase();
    const foundSkills = new Set();
    
    COMMON_SKILLS.forEach((skill) => {
        // Use word boundaries for exact matches (e.g., catching 'go' but not 'argo')
        // Escaping special chars for regex like C++, .NET
        const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b${escapedSkill}\\b`, 'i');
        
        if (regex.test(textLower)) {
            foundSkills.add(normalizeSkill(skill));
        }
    });

    return Array.from(foundSkills);
};

export const parseResumeFallback = (text) => {
    logger.info('Running fallback parser on resume text');
    
    return {
        name: null, // Hard to accurately regex name reliably without heavy NLP
        email: extractEmail(text),
        phone: extractPhone(text),
        location: null,
        skills: extractSkills(text),
        experience: [],
        education: []
    };
};
