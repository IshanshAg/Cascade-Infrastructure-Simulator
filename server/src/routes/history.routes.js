import { Router } from "express";

import {
    requireAuth
} from "../middleware/auth.middleware.js";

import {
    createScenario,
    getScenarios,
    getScenario,
    removeScenario
} from "../controllers/history.controller.js";

const router = Router();

router.use(requireAuth);

router.post("/:id/simulations", createScenario);

router.get("/:id/simulations", getScenarios);

router.get(
    "/:id/simulations/:simulationId",
    getScenario
);

router.delete(
    "/:id/simulations/:simulationId",
    removeScenario
);

export default router;