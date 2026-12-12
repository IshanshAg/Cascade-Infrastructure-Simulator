import {
    registerUser,
    loginUser
} from "../services/auth.service.js";

import {
    generateToken,
    setAuthCookie,
    clearAuthCookie
} from "../utils/token.js";

export const register = async (req, res, next) => {
    try {
        const user = await registerUser(req.body);

        const token = generateToken(user.id);

        setAuthCookie(res, token);

        res.status(201).json({
            success: true,
            data: {
                user
            }
        });
    } catch (error) {
        next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        const user = await loginUser(req.body);

        const token = generateToken(user.id);

        setAuthCookie(res, token);

        res.status(200).json({
            success: true,
            data: {
                user
            }
        });
    } catch (error) {
        next(error);
    }
};

export const logout = (req, res) => {
    clearAuthCookie(res);

    res.status(200).json({
        success: true,
        data: {
            message: "Logged out successfully"
        }
    });
};

export const getCurrentUser = (req, res) => {
    res.status(200).json({
        success: true,
        data: {
            user: req.user
        }
    });
};