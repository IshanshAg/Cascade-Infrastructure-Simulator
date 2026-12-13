import {
    describe,
    it,
    expect
} from "vitest";

import {
    compareScenarios,
    haveSameGraph
} from "./history.utils";

const graph = {
    nodes: [
        {
            id: "A",
            type: "backend",
            position: { x: 0, y: 0 }
        }
    ],
    edges: []
};

const scenario = (
    blastRadius,
    availabilityRate,
    failed,
    cascadingFailures
) => ({
    graphSnapshot: graph,

    result: {
        metrics: {
            blastRadius,
            availabilityRate,
            failed,
            cascadingFailures
        }
    }
});

describe("Scenario comparison", () => {

    it("calculates blast radius difference", () => {
        const result = compareScenarios(
            scenario(100, 0, 1, 2),
            scenario(25, 75, 1, 0)
        );

        expect(result.metrics[0].difference)
            .toBe(-75);
    });

    it("calculates availability gain", () => {
        const result = compareScenarios(
            scenario(100, 0, 1, 2),
            scenario(25, 75, 1, 0)
        );

        expect(result.metrics[1].difference)
            .toBe(75);
    });

    it("compares direct failures", () => {
        const result = compareScenarios(
            scenario(100, 0, 2, 2),
            scenario(25, 75, 1, 0)
        );

        expect(result.metrics[2].difference)
            .toBe(-1);
    });

    it("compares cascading impact", () => {
        const result = compareScenarios(
            scenario(100, 0, 2, 2),
            scenario(25, 75, 1, 0)
        );

        expect(result.metrics[3].difference)
            .toBe(-2);
    });

    it("recognizes identical graphs", () => {
        expect(
            haveSameGraph(graph, graph)
        ).toBe(true);
    });

    it("ignores cosmetic position changes", () => {
        const modified = {
            ...graph,
            nodes: [
                {
                    ...graph.nodes[0],
                    position: {
                        x: 100,
                        y: 100
                    }
                }
            ]
        };

        expect(
            haveSameGraph(graph, modified)
        ).toBe(true);
    });

    it("detects different component identities", () => {
        const modified = {
            nodes: [
                {
                    id: "B",
                    type: "backend"
                }
            ],
            edges: []
        };

        expect(
            haveSameGraph(graph, modified)
        ).toBe(false);
    });

    it("detects different dependency semantics", () => {
        const nodes = [
            { id: "A", type: "backend" },
            { id: "B", type: "database" }
        ];

        const mandatory = {
            nodes,
            edges: [
                {
                    source: "A",
                    target: "B",
                    data: {
                        dependencyType: "mandatory"
                    }
                }
            ]
        };

        const optional = {
            nodes,
            edges: [
                {
                    source: "A",
                    target: "B",
                    data: {
                        dependencyType: "optional"
                    }
                }
            ]
        };

        expect(
            haveSameGraph(mandatory, optional)
        ).toBe(false);
    });

});