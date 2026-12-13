import {
    buildGraph,
    NODE_STATUS,
    STATUS_PRIORITY,
    isUnavailable
} from "./graph.js";

function evaluateNode(nodeId, graph, statuses) {
    const dependencies =
        graph.dependencies.get(nodeId);

    const redundantGroups = new Map();

    let degraded = false;

    for (const edge of dependencies) {
        const type = edge.data.dependencyType;

        const targetStatus =
            statuses.get(edge.target);

        const unavailable =
            isUnavailable(targetStatus);

        if (type === "mandatory" && unavailable) {
            return NODE_STATUS.UNAVAILABLE;
        }

        if (type === "optional" && unavailable) {
            degraded = true;
        }

        if (type === "redundant") {
            const groupId = edge.data.groupId;

            if (!redundantGroups.has(groupId)) {
                redundantGroups.set(groupId, []);
            }

            redundantGroups
                .get(groupId)
                .push(unavailable);
        }
    }

    for (const group of redundantGroups.values()) {
        if (group.every(Boolean)) {
            return NODE_STATUS.UNAVAILABLE;
        }
    }

    return degraded
        ? NODE_STATUS.DEGRADED
        : NODE_STATUS.OPERATIONAL;
}

function getFailureReasons(nodeId, graph, statuses) {
    const reasons = [];
    const groups = new Map();

    for (const edge of graph.dependencies.get(nodeId)) {
        const type = edge.data.dependencyType;

        const unavailable = isUnavailable(
            statuses.get(edge.target)
        );

        if (type === "redundant") {
            const groupId = edge.data.groupId;

            if (!groups.has(groupId)) {
                groups.set(groupId, []);
            }

            groups.get(groupId).push(edge.target);

            continue;
        }

        if (unavailable) {
            reasons.push({
                type,
                dependencyIds: [edge.target]
            });
        }
    }

    for (const [groupId, ids] of groups) {
        if (
            ids.every(id =>
                isUnavailable(statuses.get(id))
            )
        ) {
            reasons.push({
                type: "redundant",
                groupId,
                dependencyIds: ids
            });
        }
    }

    return reasons;
}

export function propagateFailures(
    nodes,
    edges,
    failedNodeIds = []
) {
    const graph = buildGraph(nodes, edges);

    const statuses = new Map(
        nodes.map(node => [
            node.id,
            NODE_STATUS.OPERATIONAL
        ])
    );

    const directFailures = new Set(failedNodeIds);

    const queue = [];
    const queued = new Set();
    const propagation = [];

    const enqueue = id => {
        if (!queued.has(id)) {
            queue.push(id);
            queued.add(id);
        }
    };

    // Apply all direct failures before propagation.
    for (const id of directFailures) {
        if (!graph.nodeMap.has(id)) {
            throw new Error(
                `Unknown failed component: ${id}`
            );
        }

        statuses.set(id, NODE_STATUS.FAILED);

        propagation.push({
            nodeId: id,
            from: NODE_STATUS.OPERATIONAL,
            to: NODE_STATUS.FAILED
        });

        enqueue(id);
    }

    let head = 0;

    while (head < queue.length) {
        const currentId = queue[head++];

        queued.delete(currentId);

        for (
            const dependentId of
            graph.dependents.get(currentId)
        ) {
            if (directFailures.has(dependentId)) {
                continue;
            }

            const previousStatus =
                statuses.get(dependentId);

            const nextStatus = evaluateNode(
                dependentId,
                graph,
                statuses
            );

            if (
                STATUS_PRIORITY[nextStatus] <=
                STATUS_PRIORITY[previousStatus]
            ) {
                continue;
            }

            statuses.set(dependentId, nextStatus);

            propagation.push({
                nodeId: dependentId,
                from: previousStatus,
                to: nextStatus
            });

            // Degraded components remain available.
            // Only newly unavailable nodes propagate failure.
            if (
                isUnavailable(nextStatus) &&
                !isUnavailable(previousStatus)
            ) {
                enqueue(dependentId);
            }
        }
    }

    const results = nodes.map(node => ({
        nodeId: node.id,
        label: node.data.label,
        type: node.type,
        status: statuses.get(node.id),
        directFailure: directFailures.has(node.id),
        reasons: directFailures.has(node.id)
            ? [{ type: "direct" }]
            : getFailureReasons(
                node.id,
                graph,
                statuses
            )
    }));

    return {
        results,
        propagation
    };
}