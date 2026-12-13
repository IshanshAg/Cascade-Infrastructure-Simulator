import { performance } from "node:perf_hooks";

import {
    propagateFailures
} from "./propagation.js";

import {
    detectCycles
} from "./cycleDetection.js";

import {
    calculateMetrics,
    getAffectedComponents
} from "./metrics.js";

export function runSimulation(
    nodes,
    edges,
    failedNodeIds = []
) {
    const start = performance.now();

    const uniqueFailures = [
        ...new Set(failedNodeIds)
    ];

    const {
        results,
        propagation
    } = propagateFailures(
        nodes,
        edges,
        uniqueFailures
    );

    const metrics = calculateMetrics(results);

    const affectedComponents =
        getAffectedComponents(results);

    const cycleAnalysis = detectCycles(
        nodes,
        edges
    );

    const warnings = [];

    if (cycleAnalysis.hasCycles) {
        warnings.push({
            code: "CIRCULAR_DEPENDENCY",
            message:
                "Circular dependencies exist in this infrastructure."
        });
    }

    const durationMs = Number(
        (performance.now() - start).toFixed(3)
    );

    return {
        failedNodeIds: uniqueFailures,
        metrics,
        nodes: results,
        affectedComponents,
        propagation,
        cycleAnalysis,
        warnings,
        durationMs
    };
}