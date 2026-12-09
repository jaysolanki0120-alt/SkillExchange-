const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require("./routes/authRoutes");
const skillRoutes = require("./routes/skillRoutes");
const learningRoutes = require("./routes/learningRoutes");
const requestRoutes = require("./routes/requestRoutes");
const unblockRoutes = require("./routes/unblockRoutes");
const geminiRoutes = require("./routes/geminiRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

// API Routes
app.use("/api/notifications", notificationRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/learning", learningRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/unblock-requests", unblockRoutes);
app.use("/api/gemini", geminiRoutes);
// Test route
app.get("/", (req, res) => {
    res.send("Skill Exchange Platform Server is Running");
});

// AI route test
app.get("/api/ai/test", (req, res) => {
    res.json({
        message: "SkillExchange AI route is connected successfully."
    });
});

// Connect MongoDB and start server
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:");
        console.log(error.message);
    });