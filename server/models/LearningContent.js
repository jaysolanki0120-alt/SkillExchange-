
const mongoose = require("mongoose");

const learningContentSchema = new mongoose.Schema(
    {
        // Existing learning content fields
        skillName: {
            type: String,
            required: true
        },

        description: {
            type: String,
            required: true
        },

        difficulty: {
            type: String,
            required: true
        },

        topics: {
            type: [String],
            default: []
        },

        videos: [
            {
                title: String,
                url: String
            }
        ],

        resources: [
            {
                title: String,
                url: String
            }
        ],

        // New fields for student-to-student learning
        requestId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Request",
            default: null
        },

        learnerEmail: {
            type: String,
            default: ""
        },

        ownerEmail: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "LearningContent",
    learningContentSchema
);
