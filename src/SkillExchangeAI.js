import { useState } from "react";
import API from "./api";
import "./SkillExchangeAI.css";

function SkillExchangeAI() {
    const [isOpen, setIsOpen] = useState(false);
    const [isFullScreen, setIsFullScreen] = useState(false);

    const [messages, setMessages] = useState([
        {
            sender: "ai",
            text: "Hi! 👋 I'm SkillExchange AI. How can I help you?"
        }
    ]);

    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSend = async (e) => {
        e.preventDefault();

        const question = input.trim();

        if (!question || loading) {
            return;
        }

        const userMessage = {
            sender: "user",
            text: question
        };

        const updatedMessages = [
            ...messages,
            userMessage
        ];

        setMessages(updatedMessages);
        setInput("");
        setLoading(true);

        try {
            const response = await API.post("/gemini/chat", {
                messages: updatedMessages
            });

            const aiMessage = {
                sender: "ai",
                text:
                    response.data.answer ||
                    "Sorry, I could not generate a response."
            };

            setMessages((previousMessages) => [
                ...previousMessages,
                aiMessage
            ]);

        } catch (error) {

            console.log("Gemini Chat Error:", error);

            const aiMessage = {
                sender: "ai",
                text:
                    "Sorry, I'm unable to connect to Gemini right now. Please try again."
            };

            setMessages((previousMessages) => [
                ...previousMessages,
                aiMessage
            ]);

        } finally {
            setLoading(false);
        }
    };

    const toggleChat = () => {
        setIsOpen(!isOpen);

        if (isOpen) {
            setIsFullScreen(false);
        }
    };

    const toggleFullScreen = () => {
        setIsFullScreen(!isFullScreen);
    };

    return (
        <>
            {/* Floating AI Button */}
            <button
                className="skillexchange-ai-button"
                onClick={toggleChat}
                title="Open SkillExchange AI"
            >
                {isOpen ? "✕" : "🤖"}
            </button>

            {isOpen && (
                <div
                    className={
                        isFullScreen
                            ? "skillexchange-ai fullscreen"
                            : "skillexchange-ai"
                    }
                >

                    {/* Header */}
                    <div className="skillexchange-ai-header">

                        <div className="skillexchange-ai-icon">
                            🤖
                        </div>

                        <div className="skillexchange-ai-title-area">
                            <h3>SkillExchange AI</h3>

                            <span>
                                Ask me anything about SkillExchange
                            </span>
                        </div>

                        <button
                            type="button"
                            className="skillexchange-ai-expand"
                            onClick={toggleFullScreen}
                            title={
                                isFullScreen
                                    ? "Restore chat size"
                                    : "Expand chat"
                            }
                        >
                            {isFullScreen ? "↙" : "⛶"}
                        </button>

                    </div>

                    {/* Messages */}
                    <div className="skillexchange-ai-messages">

                        {messages.map((message, index) => (

                            <div
                                key={index}
                                className={
                                    message.sender === "user"
                                        ? "skillexchange-ai-message user-message"
                                        : "skillexchange-ai-message ai-message"
                                }
                            >

                                {message.sender === "ai" && (
                                    <div className="ai-message-icon">
                                        🤖
                                    </div>
                                )}

                                <div className="ai-message-text">
                                    {message.text}
                                </div>

                            </div>

                        ))}

                        {loading && (
                            <div className="skillexchange-ai-message ai-message">

                                <div className="ai-message-icon">
                                    🤖
                                </div>

                                <div className="ai-message-text">
                                    Thinking...
                                </div>

                            </div>
                        )}

                    </div>

                    {/* Input */}
                    <form
                        className="skillexchange-ai-form"
                        onSubmit={handleSend}
                    >

                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask SkillExchange AI..."
                            disabled={loading}
                        />

                        <button
                            type="submit"
                            disabled={loading}
                        >
                            ➤
                        </button>

                    </form>

                </div>
            )}
        </>
    );
}

export default SkillExchangeAI;