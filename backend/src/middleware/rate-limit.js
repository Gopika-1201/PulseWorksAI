import rateLimit, { ipKeyGenerator } from "express-rate-limit";

const limiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    max: 100,
    keyGenerator: (req) => req.user?.userId || ipKeyGenerator(req),
    handler: (req, res) => {
        res.status(429).json({
            message: "Too many requests. Please wait 5 minutes before trying again.",
            retryAfter: Math.ceil(req.rateLimit.resetTime / 1000)
        });
    },
    standardHeaders: true,
    legacyHeaders: false,
});

export default limiter;
