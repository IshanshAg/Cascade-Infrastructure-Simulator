import mongoose from "mongoose";

import Project from "../models/Project.js";
import Simulation from "../models/Simulation.js";

import AppError from "../utils/AppError.js";

import { runSimulation } from "../engine/index.js";

import {
    graphFingerprint
} from "../utils/graphFingerprint.js";


// ============================================
// VALIDATE RESOURCE ID
// ============================================

function validateId(id) {

    if (!mongoose.isObjectIdOrHexString(id)) {

        throw new AppError(
            "Invalid resource ID.",
            400,
            "INVALID_ID"
        );
    }
}


// ============================================
// VERIFY PROJECT OWNERSHIP
// ============================================

async function getOwnedProject(projectId, userId) {

    validateId(projectId);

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


// ============================================
// SAVE SIMULATION
// ============================================

export async function saveSimulation(
    projectId,
    userId,
    payload
) {

    const project = await getOwnedProject(
        projectId,
        userId
    );


    // Generate current infrastructure fingerprint

    const currentFingerprint = graphFingerprint(
        project.nodes,
        project.edges
    );


    // Reject outdated simulation results

    if (
        payload.graphFingerprint !== currentFingerprint
    ) {

        throw new AppError(
            "Infrastructure has changed. Run the simulation again.",
            409,
            "STALE_SIMULATION"
        );
    }


    // Validate selected component IDs

    const validIds = new Set(
        project.nodes.map(node => node.id)
    );

    const failedNodeIds = [
        ...new Set(payload.failedNodeIds)
    ];

    if (
        failedNodeIds.some(id => !validIds.has(id))
    ) {

        throw new AppError(
            "Selected components do not exist.",
            400,
            "INVALID_FAILED_NODES"
        );
    }


    // Execute simulation on the verified graph

    const result = runSimulation(
        project.nodes,
        project.edges,
        failedNodeIds
    );


    // Save simulation and infrastructure snapshot

    const simulation = await Simulation.create({

        projectId: project._id,

        name: payload.name,

        description: payload.description,

        graphSnapshot: {
            nodes: project.nodes,
            edges: project.edges
        },

        failedNodeIds,

        result,

        engineVersion: "1.0.0"
    });

    return simulation;
}


// ============================================
// LIST SIMULATION HISTORY
// ============================================

export async function listSimulations(
    projectId,
    userId,
    page = 1,
    limit = 10
) {

    await getOwnedProject(projectId, userId);

    const filter = { projectId };

    const [simulations, total] = await Promise.all([

        Simulation.find(filter)
            .select(
                "name description failedNodeIds " +
                "result.metrics createdAt engineVersion"
            )
            .sort({
                createdAt: -1,
                _id: -1
            })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),

        Simulation.countDocuments(filter)

    ]);

    return {

        simulations,

        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
}


// ============================================
// RETRIEVE SAVED SIMULATION
// ============================================

export async function getSimulation(
    projectId,
    userId,
    simulationId
) {

    await getOwnedProject(projectId, userId);

    validateId(simulationId);

    const simulation = await Simulation.findOne({
        _id: simulationId,
        projectId
    }).lean();

    if (!simulation) {

        throw new AppError(
            "Simulation not found.",
            404,
            "SIMULATION_NOT_FOUND"
        );
    }

    return simulation;
}


// ============================================
// DELETE SAVED SIMULATION
// ============================================

export async function deleteSimulation(
    projectId,
    userId,
    simulationId
) {

    await getOwnedProject(projectId, userId);

    validateId(simulationId);

    const simulation = await Simulation.findOneAndDelete({
        _id: simulationId,
        projectId
    });

    if (!simulation) {

        throw new AppError(
            "Simulation not found.",
            404,
            "SIMULATION_NOT_FOUND"
        );
    }

    return {
        message: "Simulation deleted successfully."
    };
}