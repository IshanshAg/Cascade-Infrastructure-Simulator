import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import projectRoutes from "./routes/project.routes.js";
import simulationRoutes from "./routes/simulation.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import historyRoutes from "./routes/history.routes.js";

import {
    notFound,
    errorHandler
} from "./middleware/error.middleware.js";

const app = express();

const clientUrl =
    process.env.CLIENT_URL || "http://localhost:5173";

app.use(helmet());

app.use(cors({
    origin: clientUrl,
    credentials: true
}));

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use("/api/v1", (req, res, next) => {
    const safeMethods = ["GET", "HEAD", "OPTIONS"];

    if (safeMethods.includes(req.method)) {
        return next();
    }

    const origin = req.get("origin");

    if (origin && origin !== clientUrl) {
        return res.status(403).json({
            success: false,
            error: {
                code: "INVALID_ORIGIN",
                message: "Request origin is not allowed"
            }
        });
    }

    next();
});

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Cascade API"
    });
});

app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/projects", simulationRoutes);
app.use("/api/v1/projects", analyticsRoutes);
app.use("/api/v1/projects", historyRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;