import {
    saveSimulationSchema,
    historyQuerySchema
} from "../validators/history.validator.js";

import {
    saveSimulation,
    listSimulations,
    getSimulation,
    deleteSimulation
} from "../services/history.service.js";

function validationError(res, validation) {
    return res.status(400).json({
        success: false,
        error: {
            code: "VALIDATION_ERROR",
            message: "Invalid request data.",
            details: validation.error.issues.map(
                issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                })
            )
        }
    });
}

export async function createScenario(req, res, next) {
    try {
        const validation =
            saveSimulationSchema.safeParse(req.body);

        if (!validation.success) {
            return validationError(res, validation);
        }

        const simulation = await saveSimulation(
            req.params.id,
            req.user.id || req.user._id,
            validation.data
        );

        return res.status(201).json({
            success: true,
            data: simulation
        });

    } catch (error) {
        next(error);
    }
}

export async function getScenarios(req, res, next) {
    try {
        const validation =
            historyQuerySchema.safeParse(req.query);

        if (!validation.success) {
            return validationError(res, validation);
        }

        const { page, limit } = validation.data;

        const result = await listSimulations(
            req.params.id,
            req.user.id || req.user._id,
            page,
            limit
        );

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        next(error);
    }
}

export async function getScenario(req, res, next) {
    try {
        const result = await getSimulation(
            req.params.id,
            req.user.id || req.user._id,
            req.params.simulationId
        );

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        next(error);
    }
}

export async function removeScenario(req, res, next) {
    try {
        const result = await deleteSimulation(
            req.params.id,
            req.user.id || req.user._id,
            req.params.simulationId
        );

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        next(error);
    }
}