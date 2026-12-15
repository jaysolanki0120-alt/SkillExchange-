
const express = require("express");
const router = express.Router();

const UnblockRequest = require("../models/UnblockRequest");

const {
    authenticateUser,
    requireAdmin
} = require("../middleware/authMiddleware");


// =========================================
// ESCAPE SPECIAL CHARACTERS
// =========================================

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const exactMatch = (value) => {
    return new RegExp(
        `^${escapeRegex(value.trim())}$`,
        "i"
    );
};


// =========================================
// SEND UNBLOCK REQUEST
// =========================================

router.post("/", authenticateUser, async (req, res) => {

    try {

        const { message } = req.body;


        // Verify that the user is blocked

        if (!req.user.blocked) {

            return res.status(403).json({
                message:
                    "Your account is not blocked."
            });

        }


        // Validate message

        if (
            typeof message !== "string" ||
            !message.trim()
        ) {

            return res.status(400).json({
                message:
                    "Message is required."
            });

        }


        // Get email from authenticated user

        const userEmail =
            req.user.email.trim().toLowerCase();


        // Prevent duplicate pending requests

        const existingRequest =
            await UnblockRequest.findOne({
                userEmail: exactMatch(userEmail),
                status: "pending"
            });


        if (existingRequest) {

            return res.status(409).json({
                message:
                    "You already have a pending unblock request."
            });

        }


        // Create unblock request

        const newRequest =
            new UnblockRequest({
                userEmail,
                message: message.trim(),
                status: "pending"
            });


        await newRequest.save();


        res.status(201).json({

            message:
                "Unblock request sent successfully.",

            request:
                newRequest

        });


    } catch (error) {

        console.log(
            "Unblock Request Error:",
            error
        );


        res.status(500).json({

            message:
                "Failed to send unblock request."

        });

    }

});



// =========================================
// GET UNBLOCK REQUESTS
// =========================================

router.get("/", authenticateUser, async (req, res) => {

    try {

        let filter = {};


        // Admin can view all unblock requests
        // Students can only view their own requests

        if (
            req.user.role !== "admin" ||
            req.user.blocked
        ) {

            filter = {
                userEmail: exactMatch(
                    req.user.email
                )
            };

        }


        const requests =
            await UnblockRequest
                .find(filter)
                .sort({
                    createdAt: -1
                });


        res.json(
            requests
        );


    } catch (error) {

        console.log(
            "Get Unblock Requests Error:",
            error
        );


        res.status(500).json({

            message:
                "Failed to fetch unblock requests."

        });

    }

});



// =========================================
// UPDATE UNBLOCK REQUEST STATUS
// ADMIN ONLY
// =========================================

router.put(
    "/:id",
    authenticateUser,
    requireAdmin,
    async (req, res) => {

        try {

            const {
                status
            } = req.body;


            // Validate request status

            if (
                !status ||
                ![
                    "pending",
                    "approved",
                    "rejected"
                ].includes(status)
            ) {

                return res.status(400).json({

                    message:
                        "Invalid unblock request status."

                });

            }


            // Update unblock request status

            const updatedRequest =
                await UnblockRequest.findByIdAndUpdate(

                    req.params.id,

                    {
                        $set: {
                            status
                        }
                    },

                    {
                        new: true,
                        runValidators: true
                    }

                );


            if (!updatedRequest) {

                return res.status(404).json({

                    message:
                        "Unblock request not found."

                });

            }


            res.json({

                message:
                    "Unblock request updated successfully.",

                request:
                    updatedRequest

            });


        } catch (error) {

            console.log(
                "Update Unblock Request Error:",
                error
            );


            res.status(500).json({

                message:
                    "Failed to update unblock request."

            });

        }

    }
);


module.exports = router;
