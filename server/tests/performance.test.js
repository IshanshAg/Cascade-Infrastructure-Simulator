import {
    describe,
    it,
    expect
} from "vitest";

import {
    performance
} from "node:perf_hooks";

import {
    runSimulation
} from "../src/engine/index.js";

import {
    analyzeCriticalNodes
} from "../src/engine/criticalNodes.js";

function generateGraph(size = 100) {
    const nodes = Array.from(
        { length: size },
        (_, index) => ({
            id: `node-${index}`,

            type: "backend",

            data: {
                label: `Component ${index}`,
                description: ""
            },

            position: {
                x: (index % 10) * 200,
                y: Math.floor(index / 10) * 150
            }
        })
    );

    const edges = [];

    for (let offset = 1; offset < size; offset++) {
        for (
            let index = offset;
            index < size;
            index++
        ) {
            if (edges.length >= 500) {
                return { nodes, edges };
            }

            edges.push({
                id: `edge-${index}-${index - offset}`,

                source: `node-${index}`,

                target: `node-${index - offset}`,

                data: {
                    dependencyType: "mandatory",
                    groupId: null
                }
            });
        }
    }

    return { nodes, edges };
}

function benchmark(callback, iterations = 100) {
    const durations = [];

    for (let i = 0; i < 5; i++) {
        callback();
    }

    for (let i = 0; i < iterations; i++) {
        const start = performance.now();

        callback();

        durations.push(
            performance.now() - start
        );
    }

    durations.sort((a, b) => a - b);

    const average = durations.reduce(
        (sum, duration) => sum + duration,
        0
    ) / durations.length;

    const p95Index =
        Math.ceil(durations.length * 0.95) - 1;

    return {
        iterations,

        averageMs: Number(
            average.toFixed(3)
        ),

        p95Ms: Number(
            durations[p95Index].toFixed(3)
        ),

        maximumMs: Number(
            durations.at(-1).toFixed(3)
        )
    };
}

describe("Simulation performance", () => {

    const graph = generateGraph();

    it("generates a maximum-size graph", () => {
        expect(graph.nodes.length).toBe(100);

        expect(graph.edges.length).toBe(500);
    });

    it("handles maximum-size infrastructure", () => {
        const result = runSimulation(
            graph.nodes,
            graph.edges,
            ["node-0"]
        );

        expect(
            result.metrics.blastRadius
        ).toBe(100);
    });

    it("benchmarks individual failure simulation", () => {
        const result = benchmark(() =>
            runSimulation(
                graph.nodes,
                graph.edges,
                ["node-0"]
            )
        );

        console.log(
            "Simulation benchmark:",
            result
        );

        expect(
            Number.isFinite(result.p95Ms)
        ).toBe(true);
    });

    it("benchmarks critical component analysis", () => {
        const result = benchmark(() =>
            analyzeCriticalNodes(
                graph.nodes,
                graph.edges
            ),
            30
        );

        console.log(
            "Analytics benchmark:",
            result
        );

        expect(
            Number.isFinite(result.p95Ms)
        ).toBe(true);

    }, 60000);

    it("produces deterministic failure metrics", () => {
        const first = runSimulation(
            graph.nodes,
            graph.edges,
            ["node-0"]
        );

        const second = runSimulation(
            graph.nodes,
            graph.edges,
            ["node-0"]
        );

        expect(first.metrics)
            .toEqual(second.metrics);
    });

});