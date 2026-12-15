
const express = require("express");
const router = express.Router();

const Skill = require("../models/Skill");
const Request = require("../models/Request");

const {
    authenticateUser
} = require("../middleware/authMiddleware");


// ===============================
// ESCAPE SPECIAL CHARACTERS
// ===============================

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


// ===============================
// CHECK SKILL MANAGEMENT ACCESS
// ===============================

const canManageSkill = (user, skill) => {

    if (user.blocked) {
        return false;
    }

    if (user.role === "admin") {
        return true;
    }

    return (
        user.email.trim().toLowerCase() ===
        skill.ownerEmail.trim().toLowerCase()
    );
};


// ===============================
// GET ALL SKILLS
// ===============================

router.get("/", authenticateUser, async (req, res) => {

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

router.get("/:id", authenticateUser, async (req, res) => {

    try {

        const skill = await Skill.findById(
            req.params.id
        );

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

router.post("/", authenticateUser, async (req, res) => {

    try {

        // Prevent blocked users from adding skills

        if (req.user.blocked) {
            return res.status(403).json({
                message: "Your account is blocked"
            });
        }

        const {
            name,
            category,
            level,
            description,
            contentUrl,
            videoUrl
        } = req.body;

        if (
            !name ||
            !category ||
            !level ||
            !description
        ) {
            return res.status(400).json({
                message: "All required fields are required"
            });
        }

        // Get owner email from authenticated user
        // Never trust ownerEmail supplied by frontend

        const ownerEmail =
            req.user.email.trim().toLowerCase();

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

router.put("/:id", authenticateUser, async (req, res) => {

    try {

        // Prevent blocked users from updating skills

        if (req.user.blocked) {
            return res.status(403).json({
                message: "Your account is blocked"
            });
        }

        const {
            name,
            category,
            level,
            description,
            contentUrl,
            videoUrl
        } = req.body;

        if (
            !name ||
            !category ||
            !level ||
            !description
        ) {
            return res.status(400).json({
                message: "Please fill in all required fields"
            });
        }

        const skill = await Skill.findById(
            req.params.id
        );

        if (!skill) {
            return res.status(404).json({
                message: "Skill not found"
            });
        }

        // Verify skill ownership or admin role

        if (!canManageSkill(req.user, skill)) {
            return res.status(403).json({
                message: "You can only update your own skills"
            });
        }

        const oldName = skill.name;
        const ownerEmail = skill.ownerEmail;


        // ===============================
        // UPDATE SKILL DETAILS
        // ===============================

        skill.name = name.trim();
        skill.category = category.trim();
        skill.level = level;
        skill.description = description.trim();
        skill.contentUrl = contentUrl || "";
        skill.videoUrl = videoUrl || "";

        await skill.save();


        // ===============================
        // UPDATE RELATED REQUESTS
        // ===============================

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

router.delete("/:id", authenticateUser, async (req, res) => {

    try {

        // Prevent blocked users from deleting skills

        if (req.user.blocked) {
            return res.status(403).json({
                message: "Your account is blocked"
            });
        }

        const skill = await Skill.findById(
            req.params.id
        );

        if (!skill) {
            return res.status(404).json({
                message: "Skill not found"
            });
        }

        // Verify skill ownership or admin role

        if (!canManageSkill(req.user, skill)) {
            return res.status(403).json({
                message: "You can only delete your own skills"
            });
        }


        // ===============================
        // FIND RELATED REQUESTS
        // ===============================

        const ownerEmailRegex = new RegExp(
            `^${escapeRegex(skill.ownerEmail.trim())}$`,
            "i"
        );

        const skillNameRegex = new RegExp(
            `^${escapeRegex(skill.name.trim())}$`,
            "i"
        );


        // ===============================
        // DELETE RELATED REQUESTS
        // ===============================

        const deleteResult = await Request.deleteMany({
            toEmail: ownerEmailRegex,
            skillWanted: skillNameRegex
        });

        console.log(
            `Deleted ${deleteResult.deletedCount} requests for ${skill.name}`
        );


        // ===============================
        // DELETE SKILL
        // ===============================

        await Skill.findByIdAndDelete(
            req.params.id
        );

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
