import { describe, it, expect } from "vitest";
import { graphSchema } from "../src/validators/graph.validator.js";

const makeNode = id => ({
    id,
    type: "backend",
    data: {
        label: id,
        description: ""
    },
    position: {
        x: 0,
        y: 0
    }
});

const makeEdge = (id, source, target, data = {}) => ({
    id,
    source,
    target,
    data: {
        dependencyType: "mandatory",
        groupId: null,
        ...data
    }
});

describe("Graph validation", () => {
    it("accepts an empty graph", () => {
        expect(graphSchema.safeParse({
            nodes: [],
            edges: []
        }).success).toBe(true);
    });

    it("accepts a valid graph", () => {
        expect(graphSchema.safeParse({
            nodes: [makeNode("A"), makeNode("B")],
            edges: [makeEdge("1", "A", "B")]
        }).success).toBe(true);
    });

    it("rejects duplicate node IDs", () => {
        expect(graphSchema.safeParse({
            nodes: [makeNode("A"), makeNode("A")],
            edges: []
        }).success).toBe(false);
    });

    it("rejects duplicate edge IDs", () => {
        expect(graphSchema.safeParse({
            nodes: [
                makeNode("A"),
                makeNode("B"),
                makeNode("C")
            ],
            edges: [
                makeEdge("1", "A", "B"),
                makeEdge("1", "A", "C")
            ]
        }).success).toBe(false);
    });

    it("rejects missing source nodes", () => {
        expect(graphSchema.safeParse({
            nodes: [makeNode("B")],
            edges: [makeEdge("1", "A", "B")]
        }).success).toBe(false);
    });

    it("rejects missing target nodes", () => {
        expect(graphSchema.safeParse({
            nodes: [makeNode("A")],
            edges: [makeEdge("1", "A", "B")]
        }).success).toBe(false);
    });

    it("rejects self-loops", () => {
        expect(graphSchema.safeParse({
            nodes: [makeNode("A")],
            edges: [makeEdge("1", "A", "A")]
        }).success).toBe(false);
    });

    it("rejects duplicate connections", () => {
        expect(graphSchema.safeParse({
            nodes: [makeNode("A"), makeNode("B")],
            edges: [
                makeEdge("1", "A", "B"),
                makeEdge("2", "A", "B")
            ]
        }).success).toBe(false);
    });

    it("accepts circular dependencies", () => {
        expect(graphSchema.safeParse({
            nodes: [makeNode("A"), makeNode("B")],
            edges: [
                makeEdge("1", "A", "B"),
                makeEdge("2", "B", "A")
            ]
        }).success).toBe(true);
    });

    it("accepts disconnected nodes", () => {
        expect(graphSchema.safeParse({
            nodes: [makeNode("A"), makeNode("B")],
            edges: []
        }).success).toBe(true);
    });

    it("rejects redundant edges without group IDs", () => {
        expect(graphSchema.safeParse({
            nodes: [makeNode("A"), makeNode("B")],
            edges: [
                makeEdge("1", "A", "B", {
                    dependencyType: "redundant"
                })
            ]
        }).success).toBe(false);
    });

    it("accepts redundant edges with group IDs", () => {
        expect(graphSchema.safeParse({
            nodes: [makeNode("A"), makeNode("B")],
            edges: [
                makeEdge("1", "A", "B", {
                    dependencyType: "redundant",
                    groupId: "database-group"
                })
            ]
        }).success).toBe(true);
    });

    it("rejects group IDs on mandatory edges", () => {
        expect(graphSchema.safeParse({
            nodes: [makeNode("A"), makeNode("B")],
            edges: [
                makeEdge("1", "A", "B", {
                    groupId: "invalid-group"
                })
            ]
        }).success).toBe(false);
    });

    it("rejects more than 100 nodes", () => {
        const nodes = Array.from(
            { length: 101 },
            (_, index) => makeNode(`node-${index}`)
        );

        expect(graphSchema.safeParse({
            nodes,
            edges: []
        }).success).toBe(false);
    });

    it("rejects more than 500 edges", () => {
        const nodes = Array.from(
            { length: 100 },
            (_, index) => makeNode(`node-${index}`)
        );

        const edges = Array.from(
            { length: 501 },
            (_, index) => makeEdge(
                `edge-${index}`,
                `node-${Math.floor(index / 99)}`,
                `node-${(Math.floor(index / 99) + index % 99 + 1) % 100}`
            )
        );

        expect(graphSchema.safeParse({
            nodes,
            edges
        }).success).toBe(false);
    });
});