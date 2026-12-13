import "dotenv/config";

import mongoose from "mongoose";

import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import User from "./src/models/User.js";

import { validateEnv } from "./src/config/env.js";


// ============================================
// SERVER STATE
// ============================================

let server;

let shuttingDown = false;


// ============================================
// SAFE ERROR REPORTING
// ============================================

function reportFailure(stage, error) {

    // Report invalid environment variable names
    // without exposing their actual values

    if (
        stage === "environment validation" &&
        error?.message?.startsWith(
            "Invalid environment configuration: "
        )
    ) {

        const fields = error.message
            .split(": ")[1]
            .split(", ")
            .filter(field =>
                [
                    "NODE_ENV",
                    "PORT",
                    "MONGODB_URI",
                    "JWT_SECRET",
                    "JWT_EXPIRES_IN",
                    "CLIENT_URL"
                ].includes(field)
            );

        console.error(
            "Invalid environment fields:",
            fields.join(", ")
        );

        return;
    }


    // Known database and server error messages

    const hints = new Map([

        [
            18,
            "Database authentication failed."
        ],

        [
            13,
            "Database operation not authorized."
        ],

        [
            11000,
            "Duplicate key. Check unique indexes."
        ],

        [
            85,
            "Index options conflict."
        ],

        [
            86,
            "Index key conflict."
        ],

        [
            "ENOTFOUND",
            "DNS lookup failed."
        ],

        [
            "ECONNREFUSED",
            "Connection refused."
        ],

        [
            "ETIMEDOUT",
            "Connection timed out."
        ],

        [
            "EADDRINUSE",
            "Port already in use."
        ],

        [
            "MongoParseError",
            "Check the MongoDB URI format."
        ],

        [
            "MongoServerSelectionError",
            "No reachable database server. Check Atlas access, DNS and TLS."
        ],

        [
            "MongooseServerSelectionError",
            "No reachable database server. Check Atlas access, DNS and TLS."
        ]

    ]);


    const hint =
        hints.get(error?.code) ??
        hints.get(error?.cause?.code) ??
        hints.get(error?.name) ??
        "Unexpected error. Inspect this step locally.";


    console.error(
        `Cascade failed during ${stage}. ${hint}`
    );

}


// ============================================
// START SERVER
// ============================================

async function startServer() {

    let stage = "environment validation";

    try {

        // Validate environment configuration

        const env = validateEnv();

        console.log(
            "Environment validation successful."
        );


        // Connect to MongoDB

        stage = "MongoDB connection";

        console.log(
            "Connecting to MongoDB..."
        );

        await connectDB();


        // Initialize user model and indexes

        stage = "User model initialization";

        await User.init();

        console.log(
            "User model initialized successfully."
        );


        // Start HTTP server

        stage = "HTTP startup";

        server = app.listen(
            env.PORT,
            "0.0.0.0",
            () => {

                console.log(
                    `Cascade API running on port ${env.PORT}`
                );

                console.log(
                    `Environment: ${env.NODE_ENV}`
                );

            }
        );


        // Handle HTTP server errors

        server.on("error", error => {

            reportFailure(
                "HTTP listener",
                error
            );

            shutdown(1);

        });


    } catch (error) {

        reportFailure(stage, error);

        await shutdown(1);

    }

}


// ============================================
// GRACEFUL SHUTDOWN
// ============================================

async function shutdown(exitCode = 0) {

    if (shuttingDown) return;

    shuttingDown = true;

    console.log(
        "Shutting down Cascade API..."
    );


    // Force shutdown after 10 seconds

    const timeout = setTimeout(() => {

        process.exit(1);

    }, 10000);

    timeout.unref();


    try {

        // Stop accepting new HTTP requests

        if (server && server.listening) {

            await new Promise((resolve, reject) => {

                server.close(error => {

                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }

                });

            });

            console.log(
                "HTTP server closed."
            );

        }


        // Disconnect MongoDB

        await mongoose.disconnect();

        console.log(
            "MongoDB disconnected."
        );


        // Clear forced shutdown timeout

        clearTimeout(timeout);

        console.log(
            "Cascade shutdown completed."
        );

        process.exit(exitCode);


    } catch (error) {

        reportFailure(
            "server shutdown",
            error
        );

        process.exit(1);

    }

}


// ============================================
// OPERATING SYSTEM SIGNAL HANDLERS
// ============================================

process.on("SIGINT", () => shutdown());

process.on("SIGTERM", () => shutdown());


// ============================================
// APPLICATION ENTRY POINT
// ============================================

startServer();