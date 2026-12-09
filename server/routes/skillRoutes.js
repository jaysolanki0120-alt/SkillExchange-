
const express = require("express");
const router = express.Router();

const Skill = require("../models/Skill");
const Request = require("../models/Request");

// Escape special characters in skill names for safe regex matching
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// ===============================
// GET ALL SKILLS
// ===============================
router.get("/", async (req, res) => {
    try {
        const skills = await Skill.find();
        res.json(skills);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Failed to fetch skills"
        });
    }
});

// ===============================
// GET SINGLE SKILL
// ===============================
router.get("/:id", async (req, res) => {
    try {
        const skill = await Skill.findById(req.params.id);

        if (!skill) {
            return res.status(404).json({
                message: "Skill not found"
            });
        }

        res.json(skill);

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Failed to fetch skill"
        });
    }
});

// ===============================
// ADD NEW SKILL
// ===============================
router.post("/", async (req, res) => {
    try {
        const {
            name,
            category,
            level,
            description,
            contentUrl,
            videoUrl,
            ownerEmail
        } = req.body;

        if (!name || !category || !level || !description || !ownerEmail) {
            return res.status(400).json({
                message: "All required fields are required"
            });
        }

        const skill = new Skill({
            name,
            category,
            level,
            description,
            contentUrl: contentUrl || "",
            videoUrl: videoUrl || "",
            ownerEmail
        });

        await skill.save();

        res.status(201).json({
            message: "Skill added successfully",
            skill
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Failed to add skill"
        });
    }
});

// ===============================
// UPDATE EXISTING SKILL
// ===============================
router.put("/:id", async (req, res) => {
    try {
        const {
            name,
            category,
            level,
            description,
            contentUrl,
            videoUrl
        } = req.body;

        if (!name || !category || !level || !description) {
            return res.status(400).json({
                message: "Please fill in all required fields"
            });
        }

        const skill = await Skill.findById(req.params.id);

        if (!skill) {
            return res.status(404).json({
                message: "Skill not found"
            });
        }

        const oldName = skill.name;
        const ownerEmail = skill.ownerEmail;

        // Update skill details
        skill.name = name.trim();
        skill.category = category.trim();
        skill.level = level;
        skill.description = description.trim();
        skill.contentUrl = contentUrl || "";
        skill.videoUrl = videoUrl || "";

        await skill.save();

        // Update related requests if the skill name changed
        const ownerEmailRegex = new RegExp(
            `^${escapeRegex(ownerEmail.trim())}$`,
            "i"
        );

        const oldSkillNameRegex = new RegExp(
            `^${escapeRegex(oldName.trim())}$`,
            "i"
        );

        const updatedRequests = await Request.updateMany(
            {
                toEmail: ownerEmailRegex,
                skillWanted: oldSkillNameRegex
            },
            {
                $set: {
                    skillWanted: skill.name,
                    contentUrl: skill.contentUrl,
                    videoUrl: skill.videoUrl
                }
            }
        );

        console.log(
            `Updated skill: ${skill.name}. Related requests updated: ${updatedRequests.modifiedCount}`
        );

        res.json({
            message: "Skill updated successfully",
            skill
        });

    } catch (error) {
        console.log("Update Skill Error:", error);

        res.status(500).json({
            message: "Failed to update skill"
        });
    }
});

// ===============================
// DELETE SKILL AND RELATED REQUESTS
// ===============================
router.delete("/:id", async (req, res) => {
    try {
        const skill = await Skill.findById(req.params.id);

        if (!skill) {
            return res.status(404).json({
                message: "Skill not found"
            });
        }

        const ownerEmailRegex = new RegExp(
            `^${escapeRegex(skill.ownerEmail.trim())}$`,
            "i"
        );

        const skillNameRegex = new RegExp(
            `^${escapeRegex(skill.name.trim())}$`,
            "i"
        );

        const deleteResult = await Request.deleteMany({
            toEmail: ownerEmailRegex,
            skillWanted: skillNameRegex
        });

        console.log(
            `Deleted ${deleteResult.deletedCount} requests for ${skill.name}`
        );

        await Skill.findByIdAndDelete(req.params.id);

        res.json({
            message: "Skill and related requests deleted successfully",
            deletedRequests: deleteResult.deletedCount
        });

    } catch (error) {
        console.log("Delete Skill Error:", error);

        res.status(500).json({
            message: "Failed to delete skill and related requests"
        });
    }
});

module.exports = router;
