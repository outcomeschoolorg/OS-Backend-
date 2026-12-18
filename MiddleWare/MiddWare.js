const jwt = require("jsonwebtoken");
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

module.exports = { verifyUser }
