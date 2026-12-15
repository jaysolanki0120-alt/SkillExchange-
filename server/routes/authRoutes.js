
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const router = express.Router();
const User = require("../models/User");

const {
    authenticateUser,
    requireAdmin
} = require("../middleware/authMiddleware");

const ADMIN_EMAIL = "admin@skillexchange.com";


// =========================
// REGISTER
// =========================

router.post("/register", async (req, res) => {

    try {

        const {
            name,
            email,
            password
        } = req.body;

        if (!name || !email || !password) {

            return res.status(400).json({
                message: "All fields are required"
            });

        }

        const existingUser =
            await User.findOne({
                email: email.toLowerCase()
            });

        if (existingUser) {

            return res.status(400).json({
                message: "Email already registered"
            });

        }

        const hashedPassword =
            await bcrypt.hash(password, 10);

        const user = new User({

            name: name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: "student",
            blocked: false

        });

        await user.save();

        res.status(201).json({

            message: "Registration successful",

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                bio: user.bio,
                blocked: user.blocked
            }

        });

    } catch (error) {

        console.log("Registration Error:");
        console.log(error);

        res.status(500).json({
            message: "Registration failed"
        });

    }

});


// =========================
// LOGIN
// =========================

router.post("/login", async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;

        if (!email || !password) {

            return res.status(400).json({
                message: "Email and password are required"
            });

        }

        const user =
            await User.findOne({
                email: email.toLowerCase()
            });

        if (!user) {

            return res.status(401).json({
                message: "Invalid email or password"
            });

        }

        const passwordMatch =
            await bcrypt.compare(
                password,
                user.password
            );

        if (!passwordMatch) {

            return res.status(401).json({
                message: "Invalid email or password"
            });

        }

        /*
         * Blocked users are still allowed to login
         * so they can submit unblock requests.
         */


        // =========================
        // GENERATE JWT TOKEN
        // =========================

        const token = jwt.sign(

            {
                id: user._id.toString()
            },

            process.env.JWT_SECRET,

            {
                algorithm: "HS256",

                expiresIn:
                    process.env.JWT_EXPIRES_IN || "1d"
            }

        );


        // =========================
        // LOGIN RESPONSE
        // =========================

        res.json({

            message: "Login successful",

            token: token,

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                bio: user.bio,
                blocked: user.blocked
            }

        });

    } catch (error) {

        console.log("Login Error:");
        console.log(error);

        res.status(500).json({
            message: "Login failed"
        });

    }

});


// =========================
// GET ALL USERS
// ADMIN ONLY
// =========================

router.get(

    "/users",
    authenticateUser,
    requireAdmin,

    async (req, res) => {

        try {

            const users =
                await User.find()
                    .select("-password")
                    .sort({
                        createdAt: -1
                    });

            res.json(users);

        } catch (error) {

            console.log("Error fetching users:");
            console.log(error);

            res.status(500).json({
                message: "Failed to fetch users"
            });

        }

    }

);


// =========================
// GET PROFILE
// =========================

router.get(

    "/profile/:email",
    authenticateUser,

    async (req, res) => {

        try {

            // Students can only access their own profile.
            // Non-blocked admins can access other profiles.

            if (
                req.user.email.toLowerCase() !==
                req.params.email.toLowerCase() &&
                (
                    req.user.role !== "admin" ||
                    req.user.blocked
                )
            ) {

                return res.status(403).json({
                    message: "Access denied"
                });

            }

            const user =
                await User.findOne({

                    email:
                        req.params.email.toLowerCase()

                }).select("-password");

            if (!user) {

                return res.status(404).json({
                    message: "User not found"
                });

            }

            res.json(user);

        } catch (error) {

            console.log("Get Profile Error:");
            console.log(error);

            res.status(500).json({
                message: "Failed to fetch profile"
            });

        }

    }

);


// =========================
// UPDATE PROFILE
// =========================

router.put(

    "/profile/:email",
    authenticateUser,

    async (req, res) => {

        try {

            // Users can only update their own profile.

            if (
                req.user.email.toLowerCase() !==
                req.params.email.toLowerCase()
            ) {

                return res.status(403).json({
                    message:
                        "You can only update your own profile"
                });

            }

            const {
                name,
                bio
            } = req.body;

            const updatedUser =
                await User.findOneAndUpdate(

                    {
                        email:
                            req.params.email.toLowerCase()
                    },

                    {
                        $set: {
                            name: name,
                            bio: bio
                        }
                    },

                    {
                        new: true,
                        runValidators: true
                    }

                ).select("-password");

            if (!updatedUser) {

                return res.status(404).json({
                    message: "User not found"
                });

            }

            res.json({

                message: "Profile updated successfully",

                user: updatedUser

            });

        } catch (error) {

            console.log("Update Profile Error:");
            console.log(error);

            res.status(500).json({
                message: "Failed to update profile"
            });

        }

    }

);


// =========================
// DELETE USER
// ADMIN ONLY
// =========================

router.delete(

    "/users/:id",
    authenticateUser,
    requireAdmin,

    async (req, res) => {

        try {

            const user =
                await User.findById(
                    req.params.id
                );

            if (!user) {

                return res.status(404).json({
                    message: "User not found"
                });

            }

            if (
                user.email.toLowerCase() === ADMIN_EMAIL
            ) {

                return res.status(403).json({
                    message: "Admin account cannot be deleted"
                });

            }

            await User.findByIdAndDelete(
                req.params.id
            );

            res.json({
                message: "User deleted successfully"
            });

        } catch (error) {

            console.log("Delete User Error:");
            console.log(error);

            res.status(500).json({
                message: "Failed to delete user"
            });

        }

    }

);


// =========================
// BLOCK USER
// ADMIN ONLY
// =========================

router.put(

    "/users/:id/block",
    authenticateUser,
    requireAdmin,

    async (req, res) => {

        try {

            const user =
                await User.findById(
                    req.params.id
                );

            if (!user) {

                return res.status(404).json({
                    message: "User not found"
                });

            }

            if (
                user.email.toLowerCase() === ADMIN_EMAIL
            ) {

                return res.status(403).json({
                    message: "Admin account cannot be blocked"
                });

            }

            user.blocked = true;

            await user.save();

            res.json({
                message: "User blocked successfully"
            });

        } catch (error) {

            console.log("Block User Error:");
            console.log(error);

            res.status(500).json({
                message: "Failed to block user"
            });

        }

    }

);


// =========================
// UNBLOCK USER
// ADMIN ONLY
// =========================

router.put(

    "/users/:id/unblock",
    authenticateUser,
    requireAdmin,

    async (req, res) => {

        try {

            const user =
                await User.findById(
                    req.params.id
                );

            if (!user) {

                return res.status(404).json({
                    message: "User not found"
                });

            }

            user.blocked = false;

            await user.save();

            res.json({
                message: "User unblocked successfully"
            });

        } catch (error) {

            console.log("Unblock User Error:");
            console.log(error);

            res.status(500).json({
                message: "Failed to unblock user"
            });

        }

    }

);


module.exports = router;
