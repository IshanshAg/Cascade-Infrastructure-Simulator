import { rateLimit } from "express-rate-limit";

const SAFE_METHODS = new Set([
    "GET",
    "HEAD",
    "OPTIONS"
]);

export const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 500,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    skip: () => process.env.NODE_ENV === "test",

    message: {
        success: false,
        error: {
            code: "RATE_LIMIT_EXCEEDED",
            message: "Too many requests. Try again later."
        }
    }
});

export const simulationLimiter = rateLimit({
    windowMs: 60 * 1000,

    limit: 60,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    skip: () => process.env.NODE_ENV === "test",

    message: {
        success: false,
        error: {
            code: "SIMULATION_RATE_LIMIT",
            message: "Too many analysis requests."
        }
    }
});

export function validateOrigin(req, res, next) {
    if (SAFE_METHODS.has(req.method)) {
        return next();
    }

    const allowedOrigin =
        process.env.CLIENT_URL ||
        "http://localhost:5173";

    const origin = req.get("Origin");

    const hasAuthCookie = Boolean(
        req.cookies?.cascade_token
    );

    if (
        (origin && origin !== allowedOrigin) ||
        (hasAuthCookie && origin !== allowedOrigin)
    ) {
        return res.status(403).json({
            success: false,
            error: {
                code: "INVALID_ORIGIN",
                message: "Request origin is not allowed."
            }
        });
    }

    next();
}