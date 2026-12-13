import {
    simulationSchema
} from "../validators/simulation.validator.js";

import {
    simulateProject,
    analyzeProjectCycles
} from "../services/simulation.service.js";

export async function simulate(req, res, next) {
    try {
        const validation = simulationSchema.safeParse(
            req.body
        );

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                error: {
                    code: "VALIDATION_ERROR",
                    message: "Invalid simulation request.",
                    details: validation.error.issues.map(
                        issue => ({
                            path: issue.path.join("."),
                            message: issue.message
                        })
                    )
                }
            });
        }

        const result = await simulateProject(
            req.params.id,
            req.user.id,
            validation.data.failedNodeIds
        );

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        next(error);
    }
}

export async function getCycles(req, res, next) {
    try {
        const result = await analyzeProjectCycles(
            req.params.id,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        next(error);
    }
}