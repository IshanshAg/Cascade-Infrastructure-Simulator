import mongoose from "mongoose";
import { performance } from "node:perf_hooks";

import Project from "../models/Project.js";
import AppError from "../utils/AppError.js";

import {
    analyzeCriticalNodes
} from "../engine/criticalNodes.js";

import {
    calculateResilience
} from "../engine/resilience.js";

import {
    detectCycles
} from "../engine/cycleDetection.js";

async function getOwnedProject(projectId, userId) {
    if (!mongoose.isObjectIdOrHexString(projectId)) {
        throw new AppError(
            "Invalid project ID.",
            400,
            "INVALID_PROJECT_ID"
        );
    }

    const project = await Project.findOne({
        _id: projectId,
        ownerId: userId
    }).lean();

    if (!project) {
        throw new AppError(
            "Project not found.",
            404,
            "PROJECT_NOT_FOUND"
        );
    }

    return project;
}

export async function getProjectAnalytics(
    projectId,
    userId
) {
    const project = await getOwnedProject(
        projectId,
        userId
    );

    const start = performance.now();

    const { nodes, edges } = project;

    const criticalNodes = analyzeCriticalNodes(
        nodes,
        edges
    );

    const resilience = calculateResilience(
        criticalNodes
    );

    const cycleAnalysis = detectCycles(
        nodes,
        edges
    );

    const componentDistribution = {};

    const dependencyDistribution = {
        mandatory: 0,
        optional: 0,
        redundant: 0
    };

    const riskDistribution = {
        critical: 0,
        high: 0,
        moderate: 0,
        low: 0
    };

    for (const node of nodes) {
        componentDistribution[node.type] =
            (componentDistribution[node.type] || 0) + 1;
    }

    for (const edge of edges) {
        const type = edge.data.dependencyType;

        dependencyDistribution[type]++;
    }

    for (const node of criticalNodes) {
        riskDistribution[node.riskLevel]++;
    }

    return {
        projectId: project._id,
        projectName: project.name,

        overview: {
            totalComponents: nodes.length,
            totalDependencies: edges.length,
            circularDependencies:
                cycleAnalysis.cycles.length
        },

        resilience,
        criticalNodes,

        singlePointsOfFailure:
            criticalNodes.filter(
                node => node.isSinglePointOfFailure
            ),

        componentDistribution,
        dependencyDistribution,
        riskDistribution,
        cycleAnalysis,

        durationMs: Number(
            (performance.now() - start).toFixed(3)
        )
    };
}

export async function getCriticalNodes(
    projectId,
    userId
) {
    const project = await getOwnedProject(
        projectId,
        userId
    );

    return analyzeCriticalNodes(
        project.nodes,
        project.edges
    );
}