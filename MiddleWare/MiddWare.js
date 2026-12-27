const jwt = require("jsonwebtoken");
const adminOutCome = require("../Model/UserModel");
require("dotenv").config();

const getTokenFromRequest = (req) => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
        return authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
    }

    const cookieHeader = req.headers.cookie;
    if (!cookieHeader) return null;

    const tokenCookie = cookieHeader
        .split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith("os_token="));

    return tokenCookie ? decodeURIComponent(tokenCookie.split("=")[1]) : null;
};

const verifyUser = (req, res, next) => {
    const token = getTokenFromRequest(req);

    if (!token) {
        return res.status(401).json({
            status: false,
            message: "Authentication token missing"
        });
    }

    jwt.verify(
        token,
        process.env.JWT_SECRET,
        (err, data) => {
            if (err) {
                res.status(401).json({
                    status: false,
                    message: "Invalid token"
                })
            } else {
                req.user = data;
                next();
            }

        })
}

// Use after verifyUser. The role is read from the database, not the token, so
// role changes and deleted accounts take effect immediately.
const requireRole = (...roles) => async (req, res, next) => {
    try {
        const user = await adminOutCome.findById(req.user._id).select("role");

        if (!user || !roles.includes(user.role)) {
            return res.status(403).json({
                status: false,
                message: "You do not have permission to do this"
            });
        }

        next();
    } catch (err) {
        console.error("Role check failed:", err);
        res.status(500).json({
            status: false,
            message: "Server error"
        });
    }
}

const SELF_REGISTER_ROLES = ["student", "instructor"];
const ADMIN_CREATED_ROLES = ["management", "admin"];

// Anyone can sign up as a student or instructor; only an admin can create the rest.
const authorizeRegistration = (req, res, next) => {
    const role = req.body?.role;

    if (SELF_REGISTER_ROLES.includes(role)) return next();

    if (!ADMIN_CREATED_ROLES.includes(role)) {
        return res.status(400).json({
            status: false,
            message: "A valid role is required"
        });
    }

    verifyUser(req, res, () => requireRole("admin")(req, res, next));
}

module.exports = { verifyUser, requireRole, authorizeRegistration }
