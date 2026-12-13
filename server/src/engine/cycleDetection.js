import { buildGraph } from "./graph.js";

export function detectCycles(nodes, edges) {
    const graph = buildGraph(nodes, edges);

    const visited = new Set();
    const active = new Set();

    const path = [];
    const cycles = [];

    function dfs(nodeId) {
        visited.add(nodeId);
        active.add(nodeId);

        path.push(nodeId);

        for (
            const edge of
            graph.dependencies.get(nodeId)
        ) {
            const target = edge.target;

            if (!visited.has(target)) {
                dfs(target);
            } else if (active.has(target)) {
                const start = path.indexOf(target);

                cycles.push([
                    ...path.slice(start),
                    target
                ]);
            }
        }

        path.pop();
        active.delete(nodeId);
    }

    for (const node of nodes) {
        if (!visited.has(node.id)) {
            dfs(node.id);
        }
    }

    return {
        hasCycles: cycles.length > 0,
        cycles
    };
}