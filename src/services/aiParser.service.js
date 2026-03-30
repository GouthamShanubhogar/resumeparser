import openai from '../config/openAi.js';
import logger from '../utils/logger.js';
import { parseResumeFallback } from './fallbackParser.service.js';

const SYSTEM_PROMPT = `You are an expert resume parser. Extract structured information from resumes with high accuracy.

Rules:
* Return ONLY valid JSON (no explanation)
* If a field is missing, return null or empty array
* Normalize skills (ReactJS -> React, Node -> Node.js)
* Extract real-world meaningful entities only
* Avoid duplicates

OUTPUT FORMAT:
{
  "name": string,
  "email": string,
  "phone": string,
  "location": string,
  "skills": string[],
  "experience": [
    {
      "company": string,
      "role": string,
      "duration": string
    }
  ],
  "education": string[]
}`;

export const parseResumeAI = async (cleanedText) => {
    try {
        if (!process.env.OPENAI_API_KEY) {
            throw new Error('OPENAI_API_KEY is missing');
        }

        logger.info('Sending text to OpenAI for parsing...');

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini", // Cost-effective, very fast, extremely accurate for generic JSON tasks
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: `USER:\n${cleanedText}` }
            ],
            response_format: { type: "json_object" }, // Guarantee JSON output
            temperature: 0.1 // Keeping it deterministic and low hallucination
        });

        const rawResponse = completion.choices[0]?.message?.content;
        
        if (!rawResponse) {
            throw new Error('Empty response from OpenAI');
        }

        let parsedData;
        try {
            parsedData = JSON.parse(rawResponse);
        } catch (err) {
            logger.error('Failed to parse OpenAI JSON response', { err: err.message });
            throw new Error('Invalid JSON structure returned from AI');
        }

        // Post-processing Bonus: Deduplication and Capitalization of Skills
        if (Array.isArray(parsedData.skills)) {
            // Capitalize then Deduplicate
            const processedSkills = parsedData.skills
                .map(skill => {
                    const str = skill.trim();
                    if (!str) return null;
                    return str.replace(/\b\w/g, l => l.toUpperCase());
                })
                .filter(Boolean);

            parsedData.skills = [...new Set(processedSkills)];
        }

        logger.info('AI parsing successful');
        return parsedData;

    } catch (error) {
        logger.warn('AI Parsing failed, falling back to manual fallback parser.', { error: error.message });
        return parseResumeFallback(cleanedText);
    }
};
