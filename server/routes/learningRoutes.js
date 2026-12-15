
const express = require("express");
const router = express.Router();

const LearningContent = require("../models/LearningContent");
const Request = require("../models/Request");

const {
    authenticateUser,
    requireAdmin
} = require("../middleware/authMiddleware");


// =========================
// LEARNING ACCESS FILTER
// =========================

const getLearningFilter = (user) => {

    if (user.role === "admin" && !user.blocked) {
        return {};
    }

    const email = user.email.toLowerCase();

    return {
        $or: [
            { requestId: null },
            { learnerEmail: email },
            { ownerEmail: email }
        ]
    };
};


// =========================
// GET ALL LEARNING CONTENT
// =========================

router.get("/", authenticateUser, async (req, res) => {
    try {

        const contents = await LearningContent.find(
            getLearningFilter(req.user)
        ).sort({
            createdAt: -1
        });

        res.json(contents);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Failed to fetch learning content"
        });
    }
});


// =========================
// GET LEARNING CONTENT BY SKILL
// =========================

router.get("/:skillName", authenticateUser, async (req, res) => {
    try {

        const content = await LearningContent.findOne({
            skillName: req.params.skillName,
            ...getLearningFilter(req.user)
        });

        if (!content) {
            return res.status(404).json({
                message: "Learning content not found"
            });
        }

        res.json(content);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Failed to fetch learning content"
        });
    }
});


// =========================
// ADD LEARNING CONTENT
// =========================

router.post("/", authenticateUser, async (req, res) => {
    try {

        if (req.user.blocked) {
            return res.status(403).json({
                message: "Your account is blocked"
            });
        }

        const {
            skillName,
            description,
            difficulty,
            topics,
            videos,
            resources,
            requestId,
            learnerEmail,
            ownerEmail
        } = req.body;

        if (!skillName || !description || !difficulty) {
            return res.status(400).json({
                message: "Skill name, description and difficulty are required"
            });
        }


        // =========================
        // STUDENT-TO-STUDENT
        // LEARNING CONTENT
        // =========================

        if (requestId) {

            if (!learnerEmail || !ownerEmail) {
                return res.status(400).json({
                    message: "Learner email and owner email are required"
                });
            }

            const exchangeRequest = await Request.findById(
                requestId
            );

            if (!exchangeRequest) {
                return res.status(404).json({
                    message: "Skill exchange request not found"
                });
            }

            // Verify authenticated skill owner

            if (
                req.user.email.toLowerCase() !==
                exchangeRequest.toEmail.toLowerCase()
            ) {
                return res.status(403).json({
                    message: "Only the skill owner can provide learning content"
                });
            }

            // Only accepted requests can receive content

            if (exchangeRequest.status !== "accepted") {
                return res.status(400).json({
                    message: "Learning content can only be provided after accepting the request"
                });
            }

            // Verify learner and owner

            if (
                exchangeRequest.fromEmail.toLowerCase() !==
                    learnerEmail.toLowerCase() ||
                exchangeRequest.toEmail.toLowerCase() !==
                    ownerEmail.toLowerCase()
            ) {
                return res.status(403).json({
                    message: "Learner or skill owner does not match this request"
                });
            }

            // Verify requested skill

            if (
                exchangeRequest.skillWanted.trim().toLowerCase() !==
                skillName.trim().toLowerCase()
            ) {
                return res.status(400).json({
                    message: "Skill name does not match the accepted request"
                });
            }

            // Create or update content for this request

            const content = await LearningContent.findOneAndUpdate(
                {
                    requestId: exchangeRequest._id
                },
                {
                    skillName: exchangeRequest.skillWanted,
                    description,
                    difficulty,
                    topics: topics || [],
                    videos: videos || [],
                    resources: resources || [],
                    requestId: exchangeRequest._id,
                    learnerEmail: exchangeRequest.fromEmail.toLowerCase(),
                    ownerEmail: exchangeRequest.toEmail.toLowerCase()
                },
                {
                    new: true,
                    upsert: true,
                    runValidators: true,
                    setDefaultsOnInsert: true
                }
            );

            return res.status(201).json({
                message: "Learning content provided successfully",
                content
            });
        }


        // =========================
        // ADMIN LEARNING CONTENT
        // =========================

        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Only administrators can add general learning content"
            });
        }

        const content = new LearningContent({
            skillName,
            description,
            difficulty,
            topics: topics || [],
            videos: videos || [],
            resources: resources || []
        });

        await content.save();

        res.status(201).json({
            message: "Learning content added successfully",
            content
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Failed to add learning content"
        });
    }
});


// =========================
// UPDATE LEARNING CONTENT
// ADMIN ONLY
// =========================

router.put(
    "/:id",
    authenticateUser,
    requireAdmin,
    async (req, res) => {

        try {

            // Allow only learning content fields

            const allowedFields = [
                "skillName",
                "description",
                "difficulty",
                "topics",
                "videos",
                "resources"
            ];

            const updates = {};

            allowedFields.forEach((field) => {

                if (
                    Object.prototype.hasOwnProperty.call(
                        req.body,
                        field
                    )
                ) {
                    updates[field] = req.body[field];
                }

            });

            const existingContent =
                await LearningContent.findById(
                    req.params.id
                );

            if (!existingContent) {
                return res.status(404).json({
                    message: "Learning content not found"
                });
            }

            // Preserve the skill linked to an exchange request

            if (existingContent.requestId) {
                delete updates.skillName;
            }

            const content =
                await LearningContent.findByIdAndUpdate(
                    req.params.id,
                    { $set: updates },
                    {
                        new: true,
                        runValidators: true
                    }
                );

            if (!content) {
                return res.status(404).json({
                    message: "Learning content not found"
                });
            }

            res.json({
                message: "Learning content updated successfully",
                content
            });

        } catch (error) {
            console.log(error);

            res.status(500).json({
                message: "Failed to update learning content"
            });
        }
    }
);


// =========================
// DELETE LEARNING CONTENT
// ADMIN ONLY
// =========================

router.delete(
    "/:id",
    authenticateUser,
    requireAdmin,
    async (req, res) => {

        try {

            const content =
                await LearningContent.findByIdAndDelete(
                    req.params.id
                );

            if (!content) {
                return res.status(404).json({
                    message: "Learning content not found"
                });
            }

            res.json({
                message: "Learning content deleted successfully"
            });

        } catch (error) {
            console.log(error);

            res.status(500).json({
                message: "Failed to delete learning content"
            });
        }
    }
);


module.exports = router;
