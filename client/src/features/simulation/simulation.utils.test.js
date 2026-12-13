import {
    describe,
    it,
    expect
} from "vitest";

import {
    createSimulationNodes,
    createSimulationEdges,
    getRecoverySummary,
    sameFailureSelection
} from "./simulation.utils";

const nodes = [
    {
        id: "A",
        type: "backend",
        position: { x: 0, y: 0 },
        data: { label: "Backend" }
    },
    {
        id: "B",
        type: "database",
        position: { x: 0, y: 100 },
        data: { label: "Database" }
    }
];

const edges = [
    {
        id: "E1",
        source: "A",
        target: "B",
        data: {
            dependencyType: "mandatory"
        }
    }
];

const failedResult = {
    nodes: [
        {
            nodeId: "A",
            status: "unavailable"
        },
        {
            nodeId: "B",
            status: "failed"
        }
    ],
    metrics: {
        blastRadius: 100,
        availabilityRate: 0
    }
};

const recoveredResult = {
    nodes: [
        {
            nodeId: "A",
            status: "operational"
        },
        {
            nodeId: "B",
            status: "operational"
        }
    ],
    metrics: {
        blastRadius: 0,
        availabilityRate: 100
    }
};

describe("Simulation utilities", () => {

    it("uses the simulation node type", () => {
        const result = createSimulationNodes(
            nodes,
            null
        );

        expect(result[0].type).toBe("simulation");
    });

    it("preserves the original component type", () => {
        const result = createSimulationNodes(
            nodes,
            null
        );

        expect(result[0].data.componentType)
            .toBe("backend");
    });

    it("defaults to operational status", () => {
        const result = createSimulationNodes(
            nodes,
            null
        );

        expect(result[0].data.status)
            .toBe("operational");
    });

    it("applies backend simulation statuses", () => {
        const result = createSimulationNodes(
            nodes,
            failedResult
        );

        expect(result[0].data.status)
            .toBe("unavailable");

        expect(result[1].data.status)
            .toBe("failed");
    });

    it("marks selected failure components", () => {
        const result = createSimulationNodes(
            nodes,
            null,
            ["B"]
        );

        expect(result[0].data.pendingFailure)
            .toBe(false);

        expect(result[1].data.pendingFailure)
            .toBe(true);
    });

    it("prevents simulation node editing", () => {
        const result = createSimulationNodes(
            nodes,
            null
        );

        expect(result[0].draggable).toBe(false);
        expect(result[0].connectable).toBe(false);
    });

    it("does not mutate original infrastructure nodes", () => {
        const original = JSON.stringify(nodes);

        createSimulationNodes(
            nodes,
            failedResult,
            ["B"]
        );

        expect(JSON.stringify(nodes)).toBe(original);
    });

    it("animates affected dependency edges", () => {
        const result = createSimulationEdges(
            edges,
            failedResult
        );

        expect(result[0].animated).toBe(true);
    });

    it("does not animate operational dependency edges", () => {
        const result = createSimulationEdges(
            edges,
            recoveredResult
        );

        expect(result[0].animated).toBe(false);
    });

    it("does not mutate original infrastructure edges", () => {
        const original = JSON.stringify(edges);

        createSimulationEdges(
            edges,
            failedResult
        );

        expect(JSON.stringify(edges)).toBe(original);
    });

    it("calculates blast radius reduction", () => {
        const result = getRecoverySummary(
            failedResult,
            recoveredResult
        );

        expect(result.blastRadiusReduction)
            .toBe(100);
    });

    it("calculates availability improvement", () => {
        const result = getRecoverySummary(
            failedResult,
            recoveredResult
        );

        expect(result.availabilityGain)
            .toBe(100);
    });

    it("identifies improved components", () => {
        const result = getRecoverySummary(
            failedResult,
            recoveredResult
        );

        expect(result.improvedComponents)
            .toHaveLength(2);
    });

    it("handles missing previous results", () => {
        expect(getRecoverySummary(
            null,
            recoveredResult
        )).toBeNull();
    });

    it("compares failure selections independently of order", () => {
        expect(sameFailureSelection(
            ["A", "B"],
            ["B", "A"]
        )).toBe(true);
    });

    it("detects unapplied failure selection changes", () => {
        expect(sameFailureSelection(
            ["A"],
            ["A", "B"]
        )).toBe(false);
    });

    it("handles empty failure selections", () => {
        expect(sameFailureSelection(
            [],
            []
        )).toBe(true);
    });

    it("deduplicates failure selections for comparison", () => {
        expect(sameFailureSelection(
            ["A", "A"],
            ["A"]
        )).toBe(true);
    });

});