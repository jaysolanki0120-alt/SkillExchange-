const express = require("express");
const OpenAI = require("openai");

const router = express.Router();

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

router.post("/chat", async (req, res) => {
    try {
        const { messages } = req.body;

        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({
                message: "Chat messages are required."
            });
        }

        const response = await client.responses.create({
            model: "gpt-6-luna",

            instructions: `
You are SkillExchange AI, the official AI assistant for the SkillExchange Platform.

Your job is to help students understand and use the SkillExchange platform.

You can help with:
- How SkillExchange works
- Adding and managing skills
- Exploring skills
- Sending and managing skill exchange requests
- Learning content
- Student profiles
- Basic programming and technology questions
- React.js, JavaScript, HTML, CSS, Node.js, Express.js, MongoDB and other educational questions

Answer in a friendly, professional and simple way.

If the user asks about a SkillExchange feature, explain the steps clearly.

Do not pretend that you performed an action if you did not actually perform it.

Keep answers reasonably concise and easy for college students to understand.
`,

            input: messages.map((message) => ({
                role: message.sender === "user"
                    ? "user"
                    : "assistant",
                content: message.text
            }))
        });

        res.json({
            answer: response.output_text
        });

   } catch (error) {

    console.log("SkillExchange AI Error:");
    console.log(error.message);

    res.status(500).json({
        message: error.message
    });
}
});

module.exports = router;