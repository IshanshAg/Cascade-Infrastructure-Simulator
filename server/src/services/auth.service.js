import bcrypt from "bcryptjs";

import User from "../models/User.js";
import AppError from "../utils/AppError.js";

const SALT_ROUNDS = 12;

const publicUser = user => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt
});

export const registerUser = async ({
    name,
    email,
    password
}) => {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new AppError(
            "An account with this email already exists",
            409,
            "EMAIL_EXISTS"
        );
    }

    const passwordHash = await bcrypt.hash(
        password,
        SALT_ROUNDS
    );

    try {
        const user = await User.create({
            name,
            email,
            passwordHash
        });

        return publicUser(user);
    } catch (error) {
        if (error.code === 11000) {
            throw new AppError(
                "An account with this email already exists",
                409,
                "EMAIL_EXISTS"
            );
        }

        throw error;
    }
};

export const loginUser = async ({ email, password }) => {
    const user = await User.findOne({ email })
        .select("+passwordHash");

    if (!user) {
        throw new AppError(
            "Invalid email or password",
            401,
            "INVALID_CREDENTIALS"
        );
    }

    const passwordMatches = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!passwordMatches) {
        throw new AppError(
            "Invalid email or password",
            401,
            "INVALID_CREDENTIALS"
        );
    }

    return publicUser(user);
};