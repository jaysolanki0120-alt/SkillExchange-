
const express = require("express");
const router = express.Router();

const LearningContent = require("../models/LearningContent");
const Request = require("../models/Request");

// GET ALL LEARNING CONTENT
router.get("/", async (req, res) => {
    try {
        const contents = await LearningContent.find().sort({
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


// GET LEARNING CONTENT BY SKILL
router.get("/:skillName", async (req, res) => {
    try {
        const content = await LearningContent.findOne({
            skillName: req.params.skillName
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


// ADD LEARNING CONTENT
router.post("/", async (req, res) => {
    try {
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

        // STUDENT-TO-STUDENT LEARNING CONTENT
        if (requestId) {

            if (!learnerEmail || !ownerEmail) {
                return res.status(400).json({
                    message: "Learner email and owner email are required"
                });
            }

            // Find the specific skill exchange request
            const exchangeRequest = await Request.findById(requestId);

            if (!exchangeRequest) {
                return res.status(404).json({
                    message: "Skill exchange request not found"
                });
            }

            // Only accepted requests can receive learning content
            if (exchangeRequest.status !== "accepted") {
                return res.status(400).json({
                    message: "Learning content can only be provided after accepting the request"
                });
            }

            // Verify that the content belongs to the correct learner and owner
            if (
                exchangeRequest.fromEmail.toLowerCase() !== learnerEmail.toLowerCase() ||
                exchangeRequest.toEmail.toLowerCase() !== ownerEmail.toLowerCase()
            ) {
                return res.status(403).json({
                    message: "Learner or skill owner does not match this request"
                });
            }

            // Verify that the requested skill matches the content
            if (
                exchangeRequest.skillWanted.trim().toLowerCase() !==
                skillName.trim().toLowerCase()
            ) {
                return res.status(400).json({
                    message: "Skill name does not match the accepted request"
                });
            }

            // Create or update content for this exact request
            const content = await LearningContent.findOneAndUpdate(
                { requestId: exchangeRequest._id },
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

        // LEGACY ADMIN LEARNING CONTENT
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


// UPDATE LEARNING CONTENT
router.put("/:id", async (req, res) => {
    try {
        const content = await LearningContent.findByIdAndUpdate(
            req.params.id,
            req.body,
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
});


// DELETE LEARNING CONTENT
router.delete("/:id", async (req, res) => {
    try {
        const content = await LearningContent.findByIdAndDelete(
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
});


module.exports = router;
