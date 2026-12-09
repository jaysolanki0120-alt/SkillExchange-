
const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");

// Get notifications for a student
router.get("/:email", async (req, res) => {
    try {
        const notifications = await Notification.find({
            userEmail: req.params.email.toLowerCase()
        }).sort({ createdAt: -1 });

        res.json(notifications);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching notifications"
        });
    }
});

// Create a notification
router.post("/", async (req, res) => {
    try {
        const { userEmail, title, message, type } = req.body;

        const notification = await Notification.create({
            userEmail,
            title,
            message,
            type
        });

        res.status(201).json(notification);
    } catch (error) {
        res.status(500).json({
            message: "Error creating notification"
        });
    }
});

// Mark a notification as read
router.put("/:id/read", async (req, res) => {
    try {
        const notification = await Notification.findByIdAndUpdate(
            req.params.id,
            { isRead: true },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        res.json(notification);
    } catch (error) {
        res.status(500).json({
            message: "Error updating notification"
        });
    }
});

// Mark all notifications as read
router.put("/read-all/:email", async (req, res) => {
    try {
        await Notification.updateMany(
            { userEmail: req.params.email.toLowerCase() },
            { isRead: true }
        );

        res.json({
            message: "All notifications marked as read"
        });
    } catch (error) {
        res.status(500).json({
            message: "Error updating notifications"
        });
    }
});

// Delete a notification
router.delete("/:id", async (req, res) => {
    try {
        const notification = await Notification.findByIdAndDelete(
            req.params.id
        );

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        res.json({
            message: "Notification deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Error deleting notification"
        });
    }
});

module.exports = router;
