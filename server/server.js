import "dotenv/config";

import app from "./src/app.js";
import connectDB from "./src/config/db.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        const requiredVariables = [
            "MONGODB_URI",
            "JWT_SECRET"
        ];

        for (const variable of requiredVariables) {
            if (!process.env[variable]) {
                throw new Error(
                    `Missing environment variable: ${variable}`
                );
            }
        }

        if (process.env.JWT_SECRET.length < 32) {
            throw new Error("JWT_SECRET is too short");
        }

        await connectDB();

        app.listen(PORT, () => {
            console.log(
                `Cascade server running on port ${PORT}`
            );
        });
    } catch (error) {
        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();