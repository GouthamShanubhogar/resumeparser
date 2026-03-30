import openai from '../config/openAi.js';
import logger from '../utils/logger.js';
import { parseResumeFallback } from './fallbackParser.service.js';

const SYSTEM_PROMPT = `You are an expert resume parser.

STRICT RULES:
* Return ONLY valid JSON
* No explanation or extra text
* If data is missing, return null or empty array
* Extract real-world accurate values

FIELDS:
{
"name": "",
"email": "",
"phone": "",
"location": "",
"skills": [],
"experience": [
{
"company": "",
"role": "",
"duration": ""
}
],
"education": []
}

INSTRUCTIONS:
1. Extract FULL NAME from top of resume
2. Extract EMAIL (must contain @)
3. Extract PHONE (valid number)
4. Extract LOCATION (city/state/country)
5. Extract SKILLS (normalize: ReactJS → React, Node → Node.js)
6. Extract ALL EXPERIENCE entries (company, role, duration)
7. Extract EDUCATION details`;

export const parseResumeAI = async (cleanedText) => {
    let aiResponse = null;
    let aiData = {};
    let aiUsed = false;

    try {
        if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
            throw { status: 401, message: 'OPENAI_API_KEY is missing or invalid' };
        }

        logger.info('Calling OpenAI for parsing...');
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: cleanedText }
            ],
            response_format: { type: "json_object" },
            temperature: 0.1
        });

        aiResponse = completion.choices[0]?.message?.content;
        aiData = JSON.parse(aiResponse);
        aiUsed = true;

    } catch (error) {
        // Requirement 7: Quota Alert Logging
        if (error.status === 429 || (error.response && error.response.status === 429)) {
            console.error("⚠️ OpenAI quota exceeded. Using fallback parser.");
        } else {
            logger.warn('AI Parsing failed, falling back...', { error: error.message });
        }
        aiData = {};
        aiUsed = false;
    }

    // Requirement 6: Hybrid Merge
    const fallbackData = parseResumeFallback(cleanedText);

    const mergedData = {
        name: aiData.name || fallbackData.name,
        email: aiData.email || fallbackData.email,
        phone: aiData.phone || fallbackData.phone,
        location: aiData.location || fallbackData.location,
        skills: aiData.skills?.length ? [...new Set([...aiData.skills, ...fallbackData.skills])] : fallbackData.skills,
        experience: aiData.experience?.length ? aiData.experience : fallbackData.experience,
        education: aiData.education?.length ? aiData.education : fallbackData.education
    };

    // Requirement 8: Smart Logging (Upgrade)
    console.log("MODE:", aiUsed ? "AI" : "FALLBACK");
    console.log("FINAL DATA:", mergedData);

    return mergedData;
};
