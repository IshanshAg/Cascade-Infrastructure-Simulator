import { Router } from "express";

import {
    requireAuth
} from "../middleware/auth.middleware.js";

import {
    analytics,
    criticalNodes
} from "../controllers/analytics.controller.js";

const router = Router();

router.use(requireAuth);

router.get("/:id/analytics", analytics);

router.get("/:id/critical-nodes", criticalNodes);

export default router;