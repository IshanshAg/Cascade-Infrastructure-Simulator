import { Router } from "express";

import {
    requireAuth
} from "../middleware/auth.middleware.js";

import {
    analytics,
    criticalNodes
} from "../controllers/analytics.controller.js";

import {
    simulationLimiter
} from "../middleware/security.middleware.js";

const router = Router();

router.use(requireAuth);

// ============================================
// PROJECT ANALYTICS
// ============================================

router.get("/:id/analytics", simulationLimiter,analytics);


// ============================================
// CRITICAL COMPONENT RANKINGS
// ============================================

router.get("/:id/critical-nodes",simulationLimiter,criticalNodes);

export default router;