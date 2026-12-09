const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },

        category: {
            type: String,
            required: true
        },

        level: {
            type: String,
            required: true
        },

        description: {
            type: String,
            required: true
        },

        contentUrl: {
            type: String,
            default: ""
        },

        videoUrl: {
            type: String,
            default: ""
        },

        ownerEmail: {
            type: String,
            required: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Skill", skillSchema);