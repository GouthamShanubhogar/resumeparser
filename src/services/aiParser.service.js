import openai from '../config/openAi.js';
import logger from '../utils/logger.js';

const SYSTEM_PROMPT = `You are an expert resume parser.

STRICT RULES:
* Return ONLY valid JSON
* No explanation

OUTPUT FORMAT:
{
"name": "",
"email": "",
"phone": "",
"location": "",
"skills": [],
"experience": [],
"education": [],
"projects": []
}
`;

export const parseResumeAI = async (cleanedText) => {
    let aiData = {};
    try {
        if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
            return {};
        }

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: cleanedText }
            ],
            response_format: { type: "json_object" },
            temperature: 0.1
        });

        const response = completion.choices[0]?.message?.content;
        
        try {
            aiData = JSON.parse(response);
        } catch {
            aiData = {};
        }

    } catch (error) {
        console.warn('AI Parsing failed:', error.message);
        aiData = {};
    }

    return aiData;
};
