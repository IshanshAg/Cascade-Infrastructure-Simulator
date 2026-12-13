import {
    getProjectAnalytics,
    getCriticalNodes
} from "../services/analytics.service.js";

export async function analytics(req, res, next) {
    try {
        const result = await getProjectAnalytics(
            req.params.id,
            req.user.id || req.user._id
        );

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        next(error);
    }
}

export async function criticalNodes(req, res, next) {
    try {
        const result = await getCriticalNodes(
            req.params.id,
            req.user.id || req.user._id
        );

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        next(error);
    }
}