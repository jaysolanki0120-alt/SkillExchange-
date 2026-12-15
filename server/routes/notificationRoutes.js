
const express = require("express");
const router = express.Router();

const Notification = require("../models/Notification");

const {
    authenticateUser,
    requireAdmin
} = require("../middleware/authMiddleware");


// =========================================
// GET OWN NOTIFICATIONS
// =========================================

router.get("/:email", authenticateUser, async (req, res) => {

    try {

        const userEmail =
            req.user.email.trim().toLowerCase();

        // Verify notification ownership

        if (
            req.params.email.trim().toLowerCase() !==
            userEmail
        ) {

            return res.status(403).json({
                message: "You can only view your own notifications"
            });

        }

        const notifications =
            await Notification.find({
                userEmail
            }).sort({
                createdAt: -1
            });

        res.json(notifications);

    } catch (error) {

        console.log("Get Notifications Error:", error);

        res.status(500).json({
            message: "Error fetching notifications"
        });

    }

});


// =========================================
// CREATE NOTIFICATION
// ADMIN ONLY
// =========================================

router.post(
    "/",
    authenticateUser,
    requireAdmin,
    async (req, res) => {

        try {

            const {
                userEmail,
                title,
                message,
                type
            } = req.body;

            // Validate required fields

            if (
                typeof userEmail !== "string" ||
                typeof title !== "string" ||
                typeof message !== "string" ||
                !userEmail.trim() ||
                !title.trim() ||
                !message.trim()
            ) {

                return res.status(400).json({
                    message: "User email, title and message are required"
                });

            }

            const notification =
                await Notification.create({
                    userEmail: userEmail.trim().toLowerCase(),
                    title: title.trim(),
                    message: message.trim(),
                    type
                });

            res.status(201).json(notification);

        } catch (error) {

            console.log(
                "Create Notification Error:",
                error
            );

            res.status(500).json({
                message: "Error creating notification"
            });

        }

    }
);


// =========================================
// MARK ALL OWN NOTIFICATIONS AS READ
// =========================================

router.put(
    "/read-all/:email",
    authenticateUser,
    async (req, res) => {

        try {

            const userEmail =
                req.user.email.trim().toLowerCase();

            // Verify notification ownership

            if (
                req.params.email.trim().toLowerCase() !==
                userEmail
            ) {

                return res.status(403).json({
                    message: "You can only update your own notifications"
                });

            }

            await Notification.updateMany(
                {
                    userEmail
                },
                {
                    $set: {
                        isRead: true
                    }
                }
            );

            res.json({
                message: "All notifications marked as read"
            });

        } catch (error) {

            console.log(
                "Update Notifications Error:",
                error
            );

            res.status(500).json({
                message: "Error updating notifications"
            });

        }

    }
);


// =========================================
// MARK OWN NOTIFICATION AS READ
// =========================================

router.put(
    "/:id/read",
    authenticateUser,
    async (req, res) => {

        try {

            const userEmail =
                req.user.email.trim().toLowerCase();

            // Update only notifications owned by this user

            const notification =
                await Notification.findOneAndUpdate(
                    {
                        _id: req.params.id,
                        userEmail
                    },
                    {
                        $set: {
                            isRead: true
                        }
                    },
                    {
                        new: true,
                        runValidators: true
                    }
                );

            if (!notification) {

                return res.status(404).json({
                    message: "Notification not found"
                });

            }

            res.json(notification);

        } catch (error) {

            console.log(
                "Update Notification Error:",
                error
            );

            res.status(500).json({
                message: "Error updating notification"
            });

        }

    }
);


// =========================================
// DELETE OWN NOTIFICATION
// =========================================

router.delete(
    "/:id",
    authenticateUser,
    async (req, res) => {

        try {

            const userEmail =
                req.user.email.trim().toLowerCase();

            // Delete only notifications owned by this user

            const notification =
                await Notification.findOneAndDelete({
                    _id: req.params.id,
                    userEmail
                });

            if (!notification) {

                return res.status(404).json({
                    message: "Notification not found"
                });

            }

            res.json({
                message: "Notification deleted successfully"
            });

        } catch (error) {

            console.log(
                "Delete Notification Error:",
                error
            );

            res.status(500).json({
                message: "Error deleting notification"
            });

        }

    }
);


module.exports = router;
