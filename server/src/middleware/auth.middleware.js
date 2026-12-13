import mongoose from "mongoose";

import User from "../models/User.js";

import AppError from "../utils/AppError.js";

import { verifyToken } from "../utils/token.js";


// ============================================
// AUTHENTICATION MIDDLEWARE
// ============================================

export const requireAuth = async (req, res, next) => {

    // ============================================
    // EXTRACT AUTHENTICATION TOKEN
    // ============================================

    const token = req.cookies?.cascade_token;


    // ============================================
    // CHECK TOKEN EXISTENCE
    // ============================================

    if (!token) {

        return next(
            new AppError(
                "Authentication required",
                401,
                "UNAUTHORIZED"
            )
        );
    }


    // ============================================
    // VERIFY JWT TOKEN
    // ============================================

    let decoded;

    try {

        decoded = verifyToken(token);

    } catch {

        return next(
            new AppError(
                "Invalid or expired session",
                401,
                "INVALID_SESSION"
            )
        );
    }


    // ============================================
    // VALIDATE DECODED JWT PAYLOAD
    // ============================================

    if (
        !decoded ||
        typeof decoded !== "object" ||
        !mongoose.isObjectIdOrHexString(decoded.userId)
    ) {

        return next(
            new AppError(
                "Invalid session.",
                401,
                "INVALID_SESSION"
            )
        );
    }


    // ============================================
    // VERIFY USER ACCOUNT
    // ============================================

    try {

        const user = await User.findById(
            decoded.userId
        );

        if (!user) {

            return next(
                new AppError(
                    "User account not found",
                    401,
                    "UNAUTHORIZED"
                )
            );
        }


        // ============================================
        // ATTACH AUTHENTICATED USER TO REQUEST
        // ============================================

        req.user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            createdAt: user.createdAt
        };


        // Continue to the next middleware

        return next();

    } catch (error) {

        return next(error);
    }
};