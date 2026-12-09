
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        userEmail: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        title: {
            type: String,
            required: true
        },

        message: {
            type: String,
            required: true
        },

        type: {
            type: String,
            enum: [
                "new_request",
                "request_accepted",
                "request_rejected",
                "unblock_approved",
                "unblock_rejected",
                "account_blocked",
                "account_unblocked"
            ],
            required: true
        },

        isRead: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Notification", notificationSchema);
