import express from "express";
import { rateLimit } from "express-rate-limit";

import {
    register,
    login,
    logout,
    getCurrentUser
} from "../controllers/auth.controller.js";

import {
    registerSchema,
    loginSchema
} from "../validators/auth.validator.js";

import { validate } from "../middleware/validate.middleware.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skipSuccessfulRequests: true,

    message: {
        success: false,
        error: {
            code: "TOO_MANY_REQUESTS",
            message: "Too many attempts. Try again later."
        }
    }
});

router.post(
    "/register",
    authLimiter,
    validate(registerSchema),
    register
);

router.post(
    "/login",
    authLimiter,
    validate(loginSchema),
    login
);

router.post("/logout", logout);

router.get("/me", requireAuth, getCurrentUser);

export default router;