
const express = require("express");
const router = express.Router();

const Request = require("../models/Request");
const User = require("../models/User");
const Skill = require("../models/Skill");

const MAX_REJECTED_REQUESTS = 3;

// ===============================
// GET ALL REQUESTS
// ===============================
router.get("/", async (req, res) => {
    try {
        const requests = await Request.find();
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
router.post("/", async (req, res) => {
    try {
        const {
            fromEmail,
            toEmail,
            skillOffered,
            skillWanted,
            message
        } = req.body;

        if (!fromEmail || !toEmail || !skillOffered || !skillWanted) {
            return res.status(400).json({
                message: "Required request fields are missing"
            });
        }

        if (
            fromEmail.trim().toLowerCase() ===
            toEmail.trim().toLowerCase()
        ) {
            return res.status(400).json({
                message: "You cannot send a request to your own skill"
            });
        }

        const request = new Request({
            fromEmail: fromEmail.trim(),
            toEmail: toEmail.trim(),
            skillOffered,
            skillWanted,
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
router.put("/:id", async (req, res) => {
    try {
        const { status } = req.body;

        if (!status || !["accepted", "rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid request status"
            });
        }

        const existingRequest = await Request.findById(req.params.id);

        if (!existingRequest) {
            return res.status(404).json({
                message: "Request not found"
            });
        }

        // ===============================
        // ACCEPT REQUEST
        // ===============================
        if (status === "accepted") {

            // Find the original skill added by User B
            const skill = await Skill.findOne({
                ownerEmail: {
                    $regex: `^${existingRequest.toEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                    $options: "i"
                },
                name: {
                    $regex: `^${existingRequest.skillWanted.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                    $options: "i"
                }
            });

            if (!skill) {
                return res.status(404).json({
                    message: "Original skill not found. The owner may have deleted it."
                });
            }

            // Copy original learning details to the accepted request
            existingRequest.status = "accepted";
            existingRequest.contentUrl = skill.contentUrl || "";
            existingRequest.videoUrl = skill.videoUrl || "";

            await existingRequest.save();

            return res.json({
                message: "Request accepted and learning content provided successfully",
                request: existingRequest,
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

            existingRequest.status = "rejected";
            existingRequest.contentUrl = "";
            existingRequest.videoUrl = "";

            await existingRequest.save();

            const rejectedRequestCount =
                await Request.countDocuments({
                    toEmail: {
                        $regex: `^${existingRequest.toEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                        $options: "i"
                    },
                    status: "rejected"
                });

            console.log(
                "Rejected requests for skill owner:",
                existingRequest.toEmail,
                rejectedRequestCount
            );

            let automaticallyBlocked = false;

            if (rejectedRequestCount >= MAX_REJECTED_REQUESTS) {

                const user = await User.findOne({
                    email: {
                        $regex: `^${existingRequest.toEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                        $options: "i"
                    }
                });

                if (user && !user.blocked) {
                    user.blocked = true;
                    await user.save();

                    console.log(
                        "USER AUTOMATICALLY BLOCKED:",
                        user.email
                    );
                }

                automaticallyBlocked = true;
            }

            return res.json({
                message: "Request rejected successfully",
                request: existingRequest,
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
