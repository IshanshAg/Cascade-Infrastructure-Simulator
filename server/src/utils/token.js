import jwt from "jsonwebtoken";

const TOKEN_DURATION = 7 * 24 * 60 * 60 * 1000;

export const generateToken = userId => {
    return jwt.sign(
        { userId: userId.toString() },
        process.env.JWT_SECRET,
        {
            algorithm: "HS256",
            expiresIn: process.env.JWT_EXPIRES_IN || "7d"
        }
    );
};

export const verifyToken = token => {
    return jwt.verify(
        token,
        process.env.JWT_SECRET,
        {
            algorithms: ["HS256"]
        }
    );
};

export const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
});

export const setAuthCookie = (res, token) => {
    res.cookie("cascade_token", token, {
        ...cookieOptions(),
        maxAge: TOKEN_DURATION
    });
};

export const clearAuthCookie = res => {
    res.clearCookie("cascade_token", cookieOptions());
};