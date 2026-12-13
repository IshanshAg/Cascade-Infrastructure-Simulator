export const NODE_STATUS = Object.freeze({
    OPERATIONAL: "operational",
    FAILED: "failed",
    UNAVAILABLE: "unavailable",
    DEGRADED: "degraded"
});

export const STATUS_PRIORITY = Object.freeze({
    operational: 0,
    degraded: 1,
    unavailable: 2,
    failed: 3
});

export const isUnavailable = status =>
    status === NODE_STATUS.FAILED ||
    status === NODE_STATUS.UNAVAILABLE;

export function buildGraph(nodes, edges) {
    const nodeMap = new Map();
    const dependencies = new Map();
    const dependents = new Map();

    for (const node of nodes) {
        if (nodeMap.has(node.id)) {
            throw new Error(`Duplicate node: ${node.id}`);
        }

        nodeMap.set(node.id, node);
        dependencies.set(node.id, []);
        dependents.set(node.id, []);
    }

    for (const edge of edges) {
        if (
            !nodeMap.has(edge.source) ||
            !nodeMap.has(edge.target)
        ) {
            throw new Error(
                `Invalid dependency reference: ${edge.id}`
            );
        }

        dependencies.get(edge.source).push(edge);
        dependents.get(edge.target).push(edge.source);
    }

    return {
        nodeMap,
        dependencies,
        dependents
    };
}