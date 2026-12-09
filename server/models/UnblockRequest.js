const mongoose = require("mongoose");

const unblockRequestSchema = new mongoose.Schema(
    {
        userEmail: {
            type: String,
            required: true
        },

        message: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: [
                "pending",
                "approved",
                "rejected"
            ],
            default: "pending"
        }
    },
    {
        timestamps: true
    }
);

module.exports =
    mongoose.model(
        "UnblockRequest",
        unblockRequestSchema
    );