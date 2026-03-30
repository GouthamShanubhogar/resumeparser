import dotenv from 'dotenv';
dotenv.config();
import { parseResumeAI } from './src/services/aiParser.service.js';

// Test case: ALL CAPS Name (GOUTHAM SHANUBHOGAR)
const dummyTextAllCaps = `
GOUTHAM SHANUBHOGAR
Email: gouthamgouthu173@gmail.com
Phone: 7795402532
Education:
BE in Computer Science, VTU 2020
Experience:
Software Engineer at TechCorp (Jan 2021 - Present)
Skills:
React, Node.js, Python, Java, SQL, JavaScript, HTML, CSS, Express, PostgreSQL
`;

const run = async () => {
    console.log("Starting All-Caps test run...");
    try {
        const result = await parseResumeAI(dummyTextAllCaps);
        console.log("FINAL RESULT:", JSON.stringify(result, null, 2));
        
        if (result.name === "GOUTHAM SHANUBHOGAR") {
            console.log("✅ Name extraction SUCCESS (All-Caps)");
        } else {
            console.error("❌ Name extraction FAILED. Found:", result.name);
        }
    } catch (err) {
        console.error("TEST FAILED:", err);
    }
};

run();
