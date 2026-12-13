import {
    describe,
    it,
    expect
} from "vitest";

import {
    runSimulation
} from "../src/engine/index.js";

import {
    detectCycles
} from "../src/engine/cycleDetection.js";

const node = id => ({
    id,
    type: "backend",
    position: { x: 0, y: 0 },
    data: {
        label: id,
        description: ""
    }
});

const edge = (
    source,
    target,
    dependencyType = "mandatory",
    groupId = null
) => ({
    id: `${source}-${target}`,
    source,
    target,
    data: {
        dependencyType,
        groupId
    }
});

const getStatus = (result, id) =>
    result.nodes.find(
        item => item.nodeId === id
    ).status;

describe("Failure simulation engine", () => {

    it("handles an empty graph", () => {
        const result = runSimulation([], [], []);

        expect(result.metrics.totalComponents).toBe(0);
        expect(result.metrics.blastRadius).toBe(0);
    });

    it("keeps all components operational without failures", () => {
        const result = runSimulation(
            [node("A"), node("B")],
            [edge("A", "B")],
            []
        );

        expect(result.metrics.operational).toBe(2);
        expect(result.metrics.blastRadius).toBe(0);
    });

    it("marks a directly failed component", () => {
        const result = runSimulation(
            [node("A")],
            [],
            ["A"]
        );

        expect(getStatus(result, "A")).toBe("failed");
        expect(result.metrics.blastRadius).toBe(100);
    });

    it("propagates mandatory dependency failure", () => {
        const result = runSimulation(
            [node("A"), node("B")],
            [edge("A", "B")],
            ["B"]
        );

        expect(getStatus(result, "A"))
            .toBe("unavailable");

        expect(getStatus(result, "B"))
            .toBe("failed");
    });

    it("does not propagate in the wrong direction", () => {
        const result = runSimulation(
            [node("A"), node("B")],
            [edge("A", "B")],
            ["A"]
        );

        expect(getStatus(result, "B"))
            .toBe("operational");
    });

    it("propagates through a dependency chain", () => {
        const result = runSimulation(
            [node("A"), node("B"), node("C")],
            [edge("A", "B"), edge("B", "C")],
            ["C"]
        );

        expect(getStatus(result, "A"))
            .toBe("unavailable");

        expect(getStatus(result, "B"))
            .toBe("unavailable");

        expect(result.metrics.blastRadius).toBe(100);
    });

    it("preserves disconnected components", () => {
        const result = runSimulation(
            [node("A"), node("B"), node("C")],
            [edge("A", "B")],
            ["B"]
        );

        expect(getStatus(result, "C"))
            .toBe("operational");
    });

    it("supports multiple direct failures", () => {
        const result = runSimulation(
            [node("A"), node("B"), node("C")],
            [],
            ["A", "C"]
        );

        expect(result.metrics.failed).toBe(2);
        expect(result.metrics.operational).toBe(1);
    });

    it("degrades a component when an optional dependency fails", () => {
        const result = runSimulation(
            [node("A"), node("B")],
            [edge("A", "B", "optional")],
            ["B"]
        );

        expect(getStatus(result, "A"))
            .toBe("degraded");
    });

    it("does not propagate degradation as unavailability", () => {
        const result = runSimulation(
            [node("A"), node("B"), node("C")],
            [
                edge("A", "B"),
                edge("B", "C", "optional")
            ],
            ["C"]
        );

        expect(getStatus(result, "B"))
            .toBe("degraded");

        expect(getStatus(result, "A"))
            .toBe("operational");
    });

    it("survives failure of one redundant dependency", () => {
        const result = runSimulation(
            [node("A"), node("B"), node("C")],
            [
                edge("A", "B", "redundant", "db"),
                edge("A", "C", "redundant", "db")
            ],
            ["B"]
        );

        expect(getStatus(result, "A"))
            .toBe("operational");
    });

    it("fails when every redundant dependency is unavailable", () => {
        const result = runSimulation(
            [node("A"), node("B"), node("C")],
            [
                edge("A", "B", "redundant", "db"),
                edge("A", "C", "redundant", "db")
            ],
            ["B", "C"]
        );

        expect(getStatus(result, "A"))
            .toBe("unavailable");
    });

    it("evaluates independent redundancy groups", () => {
        const result = runSimulation(
            [
                node("A"),
                node("B"),
                node("C"),
                node("D"),
                node("E")
            ],
            [
                edge("A", "B", "redundant", "db"),
                edge("A", "C", "redundant", "db"),
                edge("A", "D", "redundant", "cache"),
                edge("A", "E", "redundant", "cache")
            ],
            ["B", "C"]
        );

        expect(getStatus(result, "A"))
            .toBe("unavailable");
    });

    it("reevaluates redundant dependencies after cascading failures", () => {
        const result = runSimulation(
            [
                node("A"),
                node("B"),
                node("C"),
                node("D")
            ],
            [
                edge("A", "B", "redundant", "db"),
                edge("A", "C", "redundant", "db"),
                edge("C", "D")
            ],
            ["B", "D"]
        );

        expect(getStatus(result, "C"))
            .toBe("unavailable");

        expect(getStatus(result, "A"))
            .toBe("unavailable");
    });

    it("prioritizes unavailability over degradation", () => {
        const result = runSimulation(
            [node("A"), node("B"), node("C")],
            [
                edge("A", "B", "optional"),
                edge("A", "C", "mandatory")
            ],
            ["B", "C"]
        );

        expect(getStatus(result, "A"))
            .toBe("unavailable");
    });

    it("preserves explicitly failed status", () => {
        const result = runSimulation(
            [node("A"), node("B")],
            [edge("A", "B")],
            ["A", "B"]
        );

        expect(getStatus(result, "A"))
            .toBe("failed");
    });

    it("handles circular dependencies safely", () => {
        const result = runSimulation(
            [node("A"), node("B"), node("C")],
            [
                edge("A", "B"),
                edge("B", "C"),
                edge("C", "A")
            ],
            ["A"]
        );

        expect(result.metrics.failed).toBe(1);
        expect(result.metrics.unavailable).toBe(2);
        expect(result.cycleAnalysis.hasCycles).toBe(true);
    });

    it("rejects unknown failed component IDs", () => {
        expect(() =>
            runSimulation(
                [node("A")],
                [],
                ["missing"]
            )
        ).toThrow("Unknown failed component");
    });

    it("deduplicates selected failure IDs", () => {
        const result = runSimulation(
            [node("A")],
            [],
            ["A", "A"]
        );

        expect(result.failedNodeIds).toEqual(["A"]);
        expect(result.metrics.failed).toBe(1);
    });

    it("calculates blast radius correctly", () => {
        const result = runSimulation(
            [node("A"), node("B"), node("C")],
            [edge("A", "B")],
            ["B"]
        );

        expect(result.metrics.blastRadius)
            .toBe(66.67);

        expect(result.metrics.availabilityRate)
            .toBe(33.33);
    });

    it("supports recovery through fresh simulation", () => {
        const nodes = [node("A"), node("B")];
        const edges = [edge("A", "B")];

        const failed = runSimulation(
            nodes,
            edges,
            ["B"]
        );

        const recovered = runSimulation(
            nodes,
            edges,
            []
        );

        expect(failed.metrics.blastRadius).toBe(100);
        expect(recovered.metrics.blastRadius).toBe(0);
        expect(recovered.metrics.operational).toBe(2);
    });

    it("produces repeatable simulation results", () => {
        const nodes = [node("A"), node("B")];
        const edges = [edge("A", "B")];

        const first = runSimulation(
            nodes,
            edges,
            ["B"]
        );

        const second = runSimulation(
            nodes,
            edges,
            ["B"]
        );

        expect(first.nodes).toEqual(second.nodes);
        expect(first.metrics).toEqual(second.metrics);

        expect(first.propagation)
            .toEqual(second.propagation);
    });

    it("does not mutate the original graph", () => {
        const nodes = [node("A"), node("B")];
        const edges = [edge("A", "B")];

        const original = JSON.stringify({
            nodes,
            edges
        });

        runSimulation(nodes, edges, ["B"]);

        expect(
            JSON.stringify({ nodes, edges })
        ).toBe(original);
    });

    it("handles a graph containing 100 components", () => {
        const nodes = Array.from(
            { length: 100 },
            (_, index) => node(`N${index}`)
        );

        const edges = Array.from(
            { length: 99 },
            (_, index) =>
                edge(`N${index}`, `N${index + 1}`)
        );

        const result = runSimulation(
            nodes,
            edges,
            ["N99"]
        );

        expect(result.metrics.failed).toBe(1);
        expect(result.metrics.unavailable).toBe(99);
        expect(result.metrics.blastRadius).toBe(100);
    });

    it("rejects invalid dependency references", () => {
        expect(() =>
            runSimulation(
                [node("A")],
                [edge("A", "missing")],
                []
            )
        ).toThrow("Invalid dependency reference");
    });

    it("treats degraded redundant targets as available", () => {
        const result = runSimulation(
            [
                node("A"),
                node("B"),
                node("C"),
                node("D")
            ],
            [
                edge("A", "B", "redundant", "db"),
                edge("A", "C", "redundant", "db"),
                edge("C", "D", "optional")
            ],
            ["B", "D"]
        );

        expect(getStatus(result, "C"))
            .toBe("degraded");

        expect(getStatus(result, "A"))
            .toBe("operational");
    });

});

describe("Circular dependency detection", () => {

    it("detects a circular dependency", () => {
        const result = detectCycles(
            [node("A"), node("B"), node("C")],
            [
                edge("A", "B"),
                edge("B", "C"),
                edge("C", "A")
            ]
        );

        expect(result.hasCycles).toBe(true);
        expect(result.cycles).toContainEqual(
            ["A", "B", "C", "A"]
        );
    });

    it("does not report cycles in an acyclic graph", () => {
        const result = detectCycles(
            [node("A"), node("B"), node("C")],
            [
                edge("A", "B"),
                edge("B", "C")
            ]
        );

        expect(result.hasCycles).toBe(false);
        expect(result.cycles).toEqual([]);
    });

    it("detects cycles in disconnected subgraphs", () => {
        const result = detectCycles(
            [
                node("A"),
                node("B"),
                node("C"),
                node("D")
            ],
            [
                edge("A", "B"),
                edge("C", "D"),
                edge("D", "C")
            ]
        );

        expect(result.hasCycles).toBe(true);
    });

});