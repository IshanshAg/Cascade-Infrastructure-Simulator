import { Router } from "express";

import {
    requireAuth
} from "../middleware/auth.middleware.js";

import {
    simulationLimiter
} from "../middleware/security.middleware.js";

import {
    simulate,
    getCycles
} from "../controllers/simulation.controller.js";


const router = Router();


// ============================================
// AUTHENTICATION MIDDLEWARE
// ============================================

router.use(requireAuth);


// ============================================
// SIMULATION EXECUTION
// ============================================

router.post(
    "/:id/simulate",
    simulationLimiter,
    simulate
);


// ============================================
// CYCLE DETECTION
// ============================================

router.get(
    "/:id/cycles",
    getCycles
);


export default router;