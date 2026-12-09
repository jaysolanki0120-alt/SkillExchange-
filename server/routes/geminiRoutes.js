const express = require("express");
const { GoogleGenAI } = require("@google/genai");

const router = express.Router();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

router.post("/chat", async (req, res) => {
    try {
        const { messages } = req.body;

        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({
                message: "Messages are required."
            });
        }

        const conversation = messages
            .map((message) => {
                const role =
                    message.sender === "user"
                        ? "Student"
                        : "SkillExchange AI";

                return `${role}: ${message.text}`;
            })
            .join("\n\n");

        const prompt = `
You are SkillExchange AI, the official AI assistant of the SkillExchange Platform.

The platform allows students to:
- Share their skills
- Explore skills from other students
- Send skill exchange requests
- Learn through learning content
- Manage their profile
- Connect with other students

You are speaking directly with a college student.

Your behavior:
- Be friendly and professional.
- Give clear and useful answers.
- Explain technical topics in simple language when possible.
- Help students understand how to use SkillExchange.
- For programming questions, provide accurate explanations and examples when useful.
- Do not claim that you performed an action unless you actually did it.
- If you do not know something about a specific SkillExchange feature, say so instead of making it up.
- Keep normal answers reasonably concise.

Conversation:

${conversation}

Now answer the student's latest message.
`;

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt
        });

        res.json({
            answer: response.text
        });

    } catch (error) {

    console.log("Gemini AI Error:");
    console.log(error);

    res.status(500).json({
        message: error.message
    });
}
});

module.exports = router;