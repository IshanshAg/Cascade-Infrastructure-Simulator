import { createHash } from "node:crypto";

export function graphFingerprint(nodes, edges) {
    const graph = {
        nodes: nodes.map(node => ({
            id: node.id,
            type: node.type,
            label: node.data.label,
            description: node.data.description ?? "",
            position: {
                x: node.position.x,
                y: node.position.y
            }
        })).sort((a, b) =>
            a.id.localeCompare(b.id)
        ),

        edges: edges.map(edge => ({
            id: edge.id,
            source: edge.source,
            target: edge.target,
            dependencyType: edge.data.dependencyType,
            groupId: edge.data.groupId ?? null
        })).sort((a, b) =>
            a.id.localeCompare(b.id)
        )
    };

    return createHash("sha256")
        .update(JSON.stringify(graph))
        .digest("hex");
}