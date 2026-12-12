import mongoose from "mongoose";
import AppError from "../utils/AppError.js";

export const validateObjectId = param => {
    return (req, res, next) => {
        const id = req.params[param];

        if (!mongoose.isObjectIdOrHexString(id)) {
            return next(
                new AppError(
                    "Invalid resource ID",
                    400,
                    "INVALID_ID"
                )
            );
        }

        next();
    };
};