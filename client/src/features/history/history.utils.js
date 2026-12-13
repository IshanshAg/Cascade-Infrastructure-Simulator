export function compareScenarios(first, second) {
    const a = first.result.metrics;
    const b = second.result.metrics;

    const difference = (before, after) =>
        Number((after - before).toFixed(2));

    return {
        sameGraph: haveSameGraph(
            first.graphSnapshot,
            second.graphSnapshot
        ),

        metrics: [
            {
                label: "Blast radius",
                first: a.blastRadius,
                second: b.blastRadius,
                difference: difference(
                    a.blastRadius,
                    b.blastRadius
                ),
                unit: "%"
            },
            {
                label: "Availability",
                first: a.availabilityRate,
                second: b.availabilityRate,
                difference: difference(
                    a.availabilityRate,
                    b.availabilityRate
                ),
                unit: "%"
            },
            {
                label: "Direct failures",
                first: a.failed,
                second: b.failed,
                difference: difference(
                    a.failed,
                    b.failed
                ),
                unit: ""
            },
            {
                label: "Cascading impact",
                first: a.cascadingFailures,
                second: b.cascadingFailures,
                difference: difference(
                    a.cascadingFailures,
                    b.cascadingFailures
                ),
                unit: ""
            }
        ]
    };
}

export function haveSameGraph(first, second) {
    function normalize(graph) {
        return {
            nodes: graph.nodes.map(node => ({
                id: node.id,
                type: node.type
            })).sort((a, b) =>
                a.id.localeCompare(b.id)
            ),

            edges: graph.edges.map(edge => ({
                source: edge.source,
                target: edge.target,
                dependencyType: edge.data.dependencyType,
                groupId: edge.data.groupId ?? null
            })).sort((a, b) =>
                JSON.stringify(a).localeCompare(
                    JSON.stringify(b)
                )
            )
        };
    }

    return JSON.stringify(normalize(first)) ===
        JSON.stringify(normalize(second));
}