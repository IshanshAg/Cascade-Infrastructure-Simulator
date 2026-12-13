import mongoose from "mongoose";

import Project from "../models/Project.js";

import {
    runSimulation
} from "../engine/index.js";

import {
    detectCycles
} from "../engine/cycleDetection.js";

import {
    graphFingerprint
} from "../utils/graphFingerprint.js";

function createError(statusCode, code, message) {
    const error = new Error(message);

    error.statusCode = statusCode;
    error.code = code;

    return error;
}

async function getOwnedProject(projectId, userId) {
    if (!mongoose.isObjectIdOrHexString(projectId)) {
        throw createError(
            400,
            "INVALID_PROJECT_ID",
            "Invalid project ID."
        );
    }

    const project = await Project.findOne({
        _id: projectId,
        ownerId: userId
    }).lean();

    if (!project) {
        throw createError(
            404,
            "PROJECT_NOT_FOUND",
            "Project not found."
        );
    }

    return project;
}

export async function simulateProject(
    projectId,
    userId,
    failedNodeIds
) {
    const project = await getOwnedProject(
        projectId,
        userId
    );

    const nodeIds = new Set(
        project.nodes.map(node => node.id)
    );

    const invalidIds = failedNodeIds.filter(
        id => !nodeIds.has(id)
    );

    if (invalidIds.length > 0) {
        throw createError(
            400,
            "INVALID_FAILED_NODES",
            "One or more selected components do not exist."
        );
    }

    const result = runSimulation(
        project.nodes,
        project.edges,
        failedNodeIds
    );

    return {
        projectId: project._id,
        projectName: project.name,

        ...result,

        graphFingerprint: graphFingerprint(
            project.nodes,
            project.edges
        )
    };
}

export async function analyzeProjectCycles(
    projectId,
    userId
) {
    const project = await getOwnedProject(
        projectId,
        userId
    );

    const result = detectCycles(
        project.nodes,
        project.edges
    );

    const labels = new Map(
        project.nodes.map(node => [
            node.id,
            node.data.label
        ])
    );

    return {
        ...result,

        cyclePaths: result.cycles.map(cycle =>
            cycle.map(id => ({
                nodeId: id,
                label: labels.get(id)
            }))
        )
    };
}