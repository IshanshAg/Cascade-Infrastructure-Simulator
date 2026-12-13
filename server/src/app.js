import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import path from "node:path";
import { fileURLToPath } from "node:url";


// ============================================
// ROUTE IMPORTS
// ============================================

import healthRoutes from "./routes/health.routes.js";

import authRoutes from "./routes/auth.routes.js";

import projectRoutes from "./routes/project.routes.js";

import simulationRoutes from "./routes/simulation.routes.js";

import analyticsRoutes from "./routes/analytics.routes.js";

import historyRoutes from "./routes/history.routes.js";


// ============================================
// ERROR MIDDLEWARE IMPORTS
// ============================================

import {
    notFound,
    errorHandler
} from "./middleware/error.middleware.js";


// ============================================
// SECURITY MIDDLEWARE IMPORTS
// ============================================

import {
    apiLimiter,
    validateOrigin
} from "./middleware/security.middleware.js";


// ============================================
// EXPRESS APPLICATION INITIALIZATION
// ============================================

const app = express();


// ============================================
// REVERSE PROXY CONFIGURATION
// ============================================

// Trust one reverse-proxy hop in production

if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}


const clientUrl =
    process.env.CLIENT_URL || "http://localhost:5173";


// ============================================
// SECURITY CONFIGURATION
// ============================================

// Hide Express framework identification

app.disable("x-powered-by");


// Apply HTTP security headers

app.use(helmet());


// Configure Cross-Origin Resource Sharing

app.use(cors({
    origin: clientUrl,
    credentials: true
}));


// ============================================
// REQUEST PARSING MIDDLEWARE
// ============================================

// Limit JSON request body size

app.use(express.json({
    limit: "1mb"
}));


// Parse authentication cookies

app.use(cookieParser());


// ============================================
// API SECURITY MIDDLEWARE
// ============================================

// Apply API rate limiting

app.use("/api/v1", apiLimiter);


// Validate request origins

app.use("/api/v1", validateOrigin);


// ============================================
// DEVELOPMENT-ONLY ROOT ENDPOINT
// ============================================

if (
    process.env.NODE_ENV !== "production" &&
    process.env.SERVE_CLIENT !== "true"
) {

    app.get("/", (req, res) => {

        res.json({
            success: true,
            message: "Cascade API"
        });

    });

}


// ============================================
// API ROUTES
// ============================================

// Authentication Routes

app.use(
    "/api/v1/auth",
    authRoutes
);


// Project Management Routes

app.use(
    "/api/v1/projects",
    projectRoutes
);


// Failure Simulation Routes

app.use(
    "/api/v1/projects",
    simulationRoutes
);


// Infrastructure Analytics Routes

app.use(
    "/api/v1/projects",
    analyticsRoutes
);


// Simulation History Routes

app.use(
    "/api/v1/projects",
    historyRoutes
);


// Health Check Routes

app.use(
    "/api/v1/health",
    healthRoutes
);


// ============================================
// PRODUCTION REACT FRONTEND HOSTING
// ============================================

if (
    process.env.NODE_ENV === "production" ||
    process.env.SERVE_CLIENT === "true"
) {
    // Resolve the current file and directory
    // for ES module compatibility

    const __filename = fileURLToPath(
        import.meta.url
    );

    const __dirname = path.dirname(
        __filename
    );


    // Resolve the React production build directory

    const clientDist = path.resolve(
        __dirname,
        "../../client/dist"
    );


    // Serve compiled React static files

    app.use(
        express.static(clientDist)
    );


    // ========================================
    // REACT ROUTER FALLBACK
    // ========================================

    app.get(/.*/, (req, res, next) => {

        // Preserve API routes and API 404 responses

        if (
            req.path === "/api" ||
            req.path.startsWith("/api/")
        ) {
            return next();
        }


        // Prevent missing static assets from
        // returning the React HTML document

        if (path.extname(req.path)) {
            return next();
        }


        // Serve React application for frontend routes

        res.sendFile(
            path.join(clientDist, "index.html")
        );

    });

}


// ============================================
// GLOBAL ERROR HANDLING MIDDLEWARE
// ============================================

// Handle undefined routes

app.use(notFound);


// Handle application errors

app.use(errorHandler);


// ============================================
// EXPORT EXPRESS APPLICATION
// ============================================

export default app;