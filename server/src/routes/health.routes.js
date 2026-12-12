import express from "express";
import mongoose from "mongoose";

const router = express.Router();

router.get("/", (req, res) => {
    const connected = mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        success: connected,
        service: "Cascade API",
        status: connected ? "operational" : "degraded",
        database: connected ? "connected" : "disconnected",
        uptime: Math.floor(process.uptime())
    });
});

export default router;