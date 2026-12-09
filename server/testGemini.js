require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

async function testGemini() {
    try {
        console.log("Testing Gemini...");

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: "Say hello in one short sentence."
        });

        console.log("Gemini Response:");
        console.log(response.text);

    } catch (error) {
        console.log("Gemini Test Error:");
        console.log(error.message);
    }
}

testGemini();