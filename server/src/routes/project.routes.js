import express from "express";

import {
    createProject,
    listProjects,
    getProject,
    updateProject,
    saveGraph,
    deleteProject
} from "../controllers/project.controller.js";

import {
    createProjectSchema,
    updateProjectSchema
} from "../validators/project.validator.js";

import { graphSchema } from "../validators/graph.validator.js";

import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { validateObjectId } from "../middleware/objectId.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.route("/")
    .get(listProjects)
    .post(validate(createProjectSchema), createProject);

router.route("/:id")
    .all(validateObjectId("id"))
    .get(getProject)
    .patch(validate(updateProjectSchema), updateProject)
    .delete(deleteProject);

router.put(
    "/:id/graph",
    validateObjectId("id"),
    validate(graphSchema),
    saveGraph
);

export default router;