import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";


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
// ROOT ENDPOINT
// ============================================

app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "Cascade API"
    });

});


// ============================================
// API ROUTES
// ============================================

// Health Check Routes

app.use(
    "/api/v1/health",
    healthRoutes
);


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