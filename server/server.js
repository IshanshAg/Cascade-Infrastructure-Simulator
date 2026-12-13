import "dotenv/config";

import mongoose from "mongoose";

import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import User from "./src/models/User.js";

import { validateEnv } from "./src/config/env.js";

let server;
let shuttingDown = false;

async function startServer() {
    try {
        const env = validateEnv();

        await connectDB();

        await User.init();

        server = app.listen(env.PORT, () => {
            console.log(
                `Cascade API running on port ${env.PORT}`
            );

            console.log(
                `Environment: ${env.NODE_ENV}`
            );
        });

        server.on("error", () => {
            console.error("HTTP server failed.");
            shutdown(1);
        });

    } catch {
        console.error(
            "Server startup failed. Check environment and database configuration."
        );

        await mongoose.disconnect();

        process.exit(1);
    }
}

async function shutdown(exitCode = 0) {
    if (shuttingDown) return;

    shuttingDown = true;

    console.log("Shutting down Cascade API...");

    const timeout = setTimeout(() => {
        process.exit(1);
    }, 10000);

    timeout.unref();

    try {
        if (server) {
            await new Promise((resolve, reject) => {
                server.close(error => {
                    if (error) reject(error);
                    else resolve();
                });
            });
        }

        await mongoose.disconnect();

        clearTimeout(timeout);

        process.exit(exitCode);

    } catch {
        process.exit(1);
    }
}

process.on("SIGINT", () => shutdown());
process.on("SIGTERM", () => shutdown());

startServer();