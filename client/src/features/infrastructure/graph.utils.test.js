import { describe, it, expect } from "vitest";

import {
    serializeGraph,
    validateConnection,
    validateGraphBeforeSave,
    createNode,
    createEdge
} from "./graph.utils";

const nodes = [
    {
        id: "A",
        type: "backend",
        position: { x: 0, y: 0 },
        data: {
            label: "Backend",
            description: ""
        }
    },
    {
        id: "B",
        type: "database",
        position: { x: 100, y: 100 },
        data: {
            label: "Database",
            description: ""
        }
    }
];

const edge = {
    id: "edge-1",
    source: "A",
    target: "B",
    data: {
        dependencyType: "mandatory",
        groupId: null
    }
};

describe("Graph utilities", () => {
    it("creates a component with the correct type", () => {
        const node = createNode(
            "database",
            { x: 100, y: 200 }
        );

        expect(node.id).toBeTruthy();
        expect(node.type).toBe("database");
        expect(node.data.label).toBe("Database");
        expect(node.position.x).toBe(100);
    });

    it("creates mandatory dependencies by default", () => {
        const result = createEdge({
            source: "A",
            target: "B"
        });

        expect(result.data.dependencyType)
            .toBe("mandatory");

        expect(result.data.groupId).toBeNull();
    });

    it("accepts a valid dependency", () => {
        expect(validateConnection(
            { source: "A", target: "B" },
            nodes,
            []
        )).toBe(true);
    });

    it("rejects self-loops", () => {
        expect(validateConnection(
            { source: "A", target: "A" },
            nodes,
            []
        )).toBe(false);
    });

    it("rejects duplicate dependencies", () => {
        expect(validateConnection(
            { source: "A", target: "B" },
            nodes,
            [edge]
        )).toBe(false);
    });

    it("allows a reverse connection", () => {
        expect(validateConnection(
            { source: "B", target: "A" },
            nodes,
            [edge]
        )).toBe(true);
    });

    it("rejects missing node references", () => {
        expect(validateConnection(
            { source: "A", target: "missing" },
            nodes,
            []
        )).toBe(false);
    });

    it("removes React Flow node properties", () => {
        const result = serializeGraph([
            {
                ...nodes[0],
                selected: true,
                dragging: false,
                measured: {
                    width: 190,
                    height: 60
                }
            }
        ], []);

        expect(result.nodes[0].selected)
            .toBeUndefined();

        expect(result.nodes[0].measured)
            .toBeUndefined();

        expect(result.nodes[0].dragging)
            .toBeUndefined();
    });

    it("removes React Flow edge properties", () => {
        const result = serializeGraph(nodes, [
            {
                ...edge,
                animated: true,
                style: { stroke: "red" },
                selected: true
            }
        ]);

        expect(result.edges[0].animated)
            .toBeUndefined();

        expect(result.edges[0].style)
            .toBeUndefined();

        expect(result.edges[0].selected)
            .toBeUndefined();
    });

    it("preserves redundant dependency groups", () => {
        const result = serializeGraph(nodes, [
            {
                ...edge,
                data: {
                    dependencyType: "redundant",
                    groupId: "database-cluster"
                }
            }
        ]);

        expect(result.edges[0].data.groupId)
            .toBe("database-cluster");
    });

    it("clears group IDs for mandatory dependencies", () => {
        const result = serializeGraph(nodes, [
            {
                ...edge,
                data: {
                    dependencyType: "mandatory",
                    groupId: "invalid-group"
                }
            }
        ]);

        expect(result.edges[0].data.groupId)
            .toBeNull();
    });

    it("rejects redundant dependencies without a group", () => {
        const result = validateGraphBeforeSave(nodes, [
            {
                ...edge,
                data: {
                    dependencyType: "redundant",
                    groupId: null
                }
            }
        ]);

        expect(result).toBeTruthy();
    });

    it("rejects empty component names", () => {
        const result = validateGraphBeforeSave([
            {
                ...nodes[0],
                data: {
                    label: " ",
                    description: ""
                }
            }
        ], []);

        expect(result).toBeTruthy();
    });

    it("accepts a valid graph for saving", () => {
        expect(validateGraphBeforeSave(
            nodes,
            [edge]
        )).toBeNull();
    });
});