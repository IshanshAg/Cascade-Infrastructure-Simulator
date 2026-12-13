export const STATUS_CONFIG = {
    operational: {
        label: "Operational",
        color: "#22c55e"
    },
    failed: {
        label: "Failed",
        color: "#ef4444"
    },
    unavailable: {
        label: "Unavailable",
        color: "#f97316"
    },
    degraded: {
        label: "Degraded",
        color: "#eab308"
    }
};

export function createSimulationNodes(
    nodes,
    result,
    selectedIds = []
) {
    const statuses = new Map(
        (result?.nodes || []).map(node => [
            node.nodeId,
            node.status
        ])
    );

    const selected = new Set(selectedIds);

    return nodes.map(node => ({
        ...node,
        type: "simulation",
        draggable: false,
        connectable: false,
        data: {
            ...node.data,
            componentType: node.type,
            status: statuses.get(node.id) || "operational",
            pendingFailure: selected.has(node.id)
        }
    }));
}

export function createSimulationEdges(edges, result) {
    const statuses = new Map(
        (result?.nodes || []).map(node => [
            node.nodeId,
            node.status
        ])
    );

    return edges.map(edge => {
        const targetStatus = statuses.get(edge.target);
        const sourceStatus = statuses.get(edge.source);

        const targetUnavailable =
            targetStatus === "failed" ||
            targetStatus === "unavailable";

        const sourceAffected =
            sourceStatus === "unavailable" ||
            sourceStatus === "degraded";

        const active = targetUnavailable && sourceAffected;

        return {
            ...edge,
            animated: active,
            style: {
                ...edge.style,
                ...(active && {
                    stroke: STATUS_CONFIG[sourceStatus].color,
                    strokeWidth: 2.5
                })
            }
        };
    });
}

export function getRecoverySummary(previous, current) {
    if (!previous || !current) return null;

    const previousStatuses = new Map(
        previous.nodes.map(node => [
            node.nodeId,
            node.status
        ])
    );

    const severity = {
        operational: 0,
        degraded: 1,
        unavailable: 2,
        failed: 3
    };

    const improvedComponents = current.nodes.filter(node => {
        const before = previousStatuses.get(node.nodeId);

        return before !== undefined &&
            severity[node.status] < severity[before];
    });

    return {
        improvedComponents,
        blastRadiusReduction: Number((
            previous.metrics.blastRadius -
            current.metrics.blastRadius
        ).toFixed(2)),
        availabilityGain: Number((
            current.metrics.availabilityRate -
            previous.metrics.availabilityRate
        ).toFixed(2))
    };
}

export function sameFailureSelection(first, second) {
    const a = new Set(first);
    const b = new Set(second);

    return a.size === b.size &&
        [...a].every(id => b.has(id));
}