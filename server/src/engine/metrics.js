import { NODE_STATUS } from "./graph.js";

const percentage = (value, total) => {
    if (total === 0) return 0;

    return Number(
        ((value / total) * 100).toFixed(2)
    );
};

export function calculateMetrics(results) {
    const total = results.length;

    const counts = {
        operational: 0,
        failed: 0,
        unavailable: 0,
        degraded: 0
    };

    for (const node of results) {
        counts[node.status]++;
    }

    const affected =
        counts.failed +
        counts.unavailable +
        counts.degraded;

    const offline =
        counts.failed +
        counts.unavailable;

    const cascadingFailures =
        counts.unavailable +
        counts.degraded;

    return {
        totalComponents: total,

        operational: counts.operational,
        failed: counts.failed,
        unavailable: counts.unavailable,
        degraded: counts.degraded,

        affectedComponents: affected,
        cascadingFailures,

        blastRadius: percentage(
            affected,
            total
        ),

        unavailabilityRate: percentage(
            offline,
            total
        ),

        availabilityRate: percentage(
            counts.operational + counts.degraded,
            total
        )
    };
}

export function getAffectedComponents(results) {
    return results.filter(
        node =>
            node.status !== NODE_STATUS.OPERATIONAL
    );
}