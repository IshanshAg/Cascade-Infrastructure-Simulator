import { Router } from "express";

import { requireAuth } from "../middleware/auth.middleware.js";

import {
    simulate,
    getCycles
} from "../controllers/simulation.controller.js";

const router = Router();

router.use(requireAuth);

router.post("/:id/simulate", simulate);

router.get("/:id/cycles", getCycles);

export default router;