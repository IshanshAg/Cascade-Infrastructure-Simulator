import { runSimulation } from "./index.js";

export function classifyRisk(blastRadius) {
    if (blastRadius >= 50) return "critical";
    if (blastRadius >= 25) return "high";
    if (blastRadius >= 10) return "moderate";

    return "low";
}

export function analyzeCriticalNodes(nodes, edges) {
    const analysis = nodes.map(node => {
        const result = runSimulation(
            nodes,
            edges,
            [node.id]
        );

        const metrics = result.metrics;

        return {
            nodeId: node.id,
            label: node.data.label,
            componentType: node.type,

            blastRadius: metrics.blastRadius,
            availabilityRate: metrics.availabilityRate,

            affectedComponents:
                metrics.affectedComponents,

            unavailableComponents:
                metrics.unavailable,

            degradedComponents:
                metrics.degraded,

            cascadingFailures:
                metrics.cascadingFailures,

            isSinglePointOfFailure:
                metrics.unavailable > 0,

            riskLevel:
                classifyRisk(metrics.blastRadius)
        };
    });

    analysis.sort((a, b) =>
        b.blastRadius - a.blastRadius ||
        b.unavailableComponents -
            a.unavailableComponents ||
        a.nodeId.localeCompare(b.nodeId)
    );

    return analysis.map((item, index) => ({
        rank: index + 1,
        ...item
    }));
}