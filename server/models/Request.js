
const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
    {
        fromEmail: {
            type: String,
            required: true
        },

        toEmail: {
            type: String,
            required: true
        },

        skillOffered: {
            type: String,
            required: true
        },

        skillWanted: {
            type: String,
            required: true
        },

        message: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: ["pending", "accepted", "rejected"],
            default: "pending"
        },

        contentUrl: {
            type: String,
            default: ""
        },

        videoUrl: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Request", requestSchema);
