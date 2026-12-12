import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { verifyToken } from "../utils/token.js";

export const requireAuth = async (req, res, next) => {
    const token = req.cookies.cascade_token;

    if (!token) {
        return next(
            new AppError(
                "Authentication required",
                401,
                "UNAUTHORIZED"
            )
        );
    }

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

    try {
        const user = await User.findById(decoded.userId);

        if (!user) {
            return next(
                new AppError(
                    "User account not found",
                    401,
                    "UNAUTHORIZED"
                )
            );
        }

        req.user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            createdAt: user.createdAt
        };

        next();
    } catch (error) {
        next(error);
    }
};