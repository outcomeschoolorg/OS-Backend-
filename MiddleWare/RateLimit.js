const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

// Slows down password guessing: 10 failed logins per address and account in 15 minutes.
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: (req) => `${ipKeyGenerator(req.ip)}|${String(req.body?.email ?? "").trim().toLowerCase()}`,
    message: {
        status: false,
        message: "Too many failed logins. Please try again in 15 minutes."
    }
});

module.exports = { loginLimiter }
