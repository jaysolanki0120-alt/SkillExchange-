
const express = require("express");
const router = express.Router();

const Request = require("../models/Request");
const User = require("../models/User");
const Skill = require("../models/Skill");

const {
    authenticateUser
} = require("../middleware/authMiddleware");

const MAX_REJECTED_REQUESTS = 3;


// ===============================
// ESCAPE SPECIAL CHARACTERS
// ===============================

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const exactMatch = (value) => {
    return new RegExp(
        `^${escapeRegex(value.trim())}$`,
        "i"
    );
};


// ===============================
// GET REQUESTS
// ===============================

router.get("/", authenticateUser, async (req, res) => {

    try {

        let filter = {};

        // Admin can view all requests
        // Students can only view their own requests

        if (
            req.user.role !== "admin" ||
            req.user.blocked
        ) {

            const emailRegex = exactMatch(
                req.user.email
            );

            filter = {
                $or: [
                    { fromEmail: emailRegex },
                    { toEmail: emailRegex }
                ]
            };
        }

        const requests = await Request.find(filter);

        res.json(requests);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Failed to fetch requests"
        });
    }
});


// ===============================
// CREATE REQUEST
// ===============================

router.post("/", authenticateUser, async (req, res) => {

    try {

        // Prevent blocked users from sending requests

        if (req.user.blocked) {
            return res.status(403).json({
                message: "Your account is blocked"
            });
        }

        const {
            toEmail,
            skillOffered,
            skillWanted,
            message
        } = req.body;

        if (
            typeof toEmail !== "string" ||
            typeof skillOffered !== "string" ||
            typeof skillWanted !== "string" ||
            !toEmail.trim() ||
            !skillOffered.trim() ||
            !skillWanted.trim()
        ) {
            return res.status(400).json({
                message: "Required request fields are missing"
            });
        }

        // Get sender identity from authenticated user

        const fromEmail =
            req.user.email.trim().toLowerCase();

        const receiverEmail =
            toEmail.trim().toLowerCase();

        // Prevent requests to own skills

        if (fromEmail === receiverEmail) {
            return res.status(400).json({
                message: "You cannot send a request to your own skill"
            });
        }


        // ===============================
        // VERIFY RECEIVER
        // ===============================

        const receiver = await User.findOne({
            email: exactMatch(receiverEmail)
        });

        if (!receiver) {
            return res.status(404).json({
                message: "Skill owner not found"
            });
        }

        if (receiver.blocked) {
            return res.status(403).json({
                message: "This skill owner's account is blocked"
            });
        }


        // ===============================
        // VERIFY REQUESTED SKILL
        // ===============================

        const requestedSkill = await Skill.findOne({
            ownerEmail: exactMatch(receiverEmail),
            name: exactMatch(skillWanted)
        });

        if (!requestedSkill) {
            return res.status(404).json({
                message: "Requested skill not found"
            });
        }


        // ===============================
        // SAVE REQUEST
        // ===============================

        const request = new Request({
            fromEmail,
            toEmail: receiverEmail,
            skillOffered,
            skillWanted: requestedSkill.name,
            message: message || "",
            contentUrl: "",
            videoUrl: "",
            status: "pending"
        });

        await request.save();

        res.status(201).json({
            message: "Skill request sent successfully",
            request
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Failed to create request"
        });
    }
});


// ===============================
// ACCEPT / REJECT REQUEST
// ===============================

router.put("/:id", authenticateUser, async (req, res) => {

    try {

        // Prevent blocked users from modifying requests

        if (req.user.blocked) {
            return res.status(403).json({
                message: "Your account is blocked"
            });
        }

        const { status } = req.body;

        if (
            !status ||
            !["accepted", "rejected"].includes(status)
        ) {
            return res.status(400).json({
                message: "Invalid request status"
            });
        }

        const existingRequest = await Request.findById(
            req.params.id
        );

        if (!existingRequest) {
            return res.status(404).json({
                message: "Request not found"
            });
        }


        // ===============================
        // VERIFY REQUEST OWNERSHIP
        // ===============================

        if (
            req.user.email.trim().toLowerCase() !==
            existingRequest.toEmail.trim().toLowerCase()
        ) {
            return res.status(403).json({
                message: "Only the receiving skill owner can accept or reject this request"
            });
        }


        // ===============================
        // PREVENT REPEATED STATUS CHANGES
        // ===============================

        if (existingRequest.status !== "pending") {
            return res.status(400).json({
                message: "This request has already been processed"
            });
        }


        // ===============================
        // ACCEPT REQUEST
        // ===============================

        if (status === "accepted") {

            // Find original skill added by skill owner

            const skill = await Skill.findOne({
                ownerEmail: exactMatch(
                    existingRequest.toEmail
                ),
                name: exactMatch(
                    existingRequest.skillWanted
                )
            });

            if (!skill) {
                return res.status(404).json({
                    message: "Original skill not found. The owner may have deleted it."
                });
            }


            // Update only if request is still pending

            const updatedRequest =
                await Request.findOneAndUpdate(
                    {
                        _id: existingRequest._id,
                        status: "pending"
                    },
                    {
                        $set: {
                            status: "accepted",
                            contentUrl: skill.contentUrl || "",
                            videoUrl: skill.videoUrl || ""
                        }
                    },
                    {
                        new: true,
                        runValidators: true
                    }
                );

            if (!updatedRequest) {
                return res.status(409).json({
                    message: "This request has already been processed"
                });
            }

            return res.json({

                message: "Request accepted and learning content provided successfully",

                request: updatedRequest,

                learningContent: {
                    name: skill.name,
                    category: skill.category,
                    level: skill.level,
                    description: skill.description,
                    contentUrl: skill.contentUrl || "",
                    videoUrl: skill.videoUrl || "",
                    ownerEmail: skill.ownerEmail
                }
            });
        }


        // ===============================
        // REJECT REQUEST
        // ===============================

        if (status === "rejected") {

            const updatedRequest =
                await Request.findOneAndUpdate(
                    {
                        _id: existingRequest._id,
                        status: "pending"
                    },
                    {
                        $set: {
                            status: "rejected",
                            contentUrl: "",
                            videoUrl: ""
                        }
                    },
                    {
                        new: true,
                        runValidators: true
                    }
                );

            if (!updatedRequest) {
                return res.status(409).json({
                    message: "This request has already been processed"
                });
            }


            // ===============================
            // COUNT REJECTED REQUESTS
            // ===============================

            const rejectedRequestCount =
                await Request.countDocuments({
                    toEmail: exactMatch(
                        existingRequest.toEmail
                    ),
                    status: "rejected"
                });

            console.log(
                "Rejected requests for skill owner:",
                existingRequest.toEmail,
                rejectedRequestCount
            );

            let automaticallyBlocked = false;


            // ===============================
            // AUTOMATIC ACCOUNT BLOCKING
            // ===============================

            if (
                rejectedRequestCount >=
                MAX_REJECTED_REQUESTS
            ) {

                const user = await User.findOne({
                    email: exactMatch(
                        existingRequest.toEmail
                    )
                });

                // Protect admin accounts from auto-blocking

                if (user && user.role !== "admin") {

                    if (!user.blocked) {

                        user.blocked = true;

                        await user.save();

                        console.log(
                            "USER AUTOMATICALLY BLOCKED:",
                            user.email
                        );
                    }

                    automaticallyBlocked = true;
                }
            }

            return res.json({
                message: "Request rejected successfully",
                request: updatedRequest,
                rejectedRequestCount,
                automaticallyBlocked
            });
        }

    } catch (error) {

        console.log("Update Request Error:", error);

        res.status(500).json({
            message: "Failed to update request"
        });
    }
});


module.exports = router;
