
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// =========================
// VERIFY LOGIN TOKEN
// =========================

const authenticateUser = async (req, res, next) => {
    try {

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Access denied. Please login."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        const user = await User.findById(
            decoded.id
        ).select("-password");

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        req.user = user;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token. Please login again."
        });

    }
};


// =========================
// VERIFY ADMIN ROLE
// =========================

const requireAdmin = (req, res, next) => {

    if (
        !req.user ||
        req.user.role !== "admin" ||
        req.user.blocked
    ) {
        return res.status(403).json({
            message: "Access denied. Admin only."
        });
    }

    next();
};


// =========================
// EXPORT MIDDLEWARE
// =========================

module.exports = {
    authenticateUser,
    requireAdmin
};
