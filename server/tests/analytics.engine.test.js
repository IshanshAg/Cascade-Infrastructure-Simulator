import {
    describe,
    it,
    expect
} from "vitest";

import {
    analyzeCriticalNodes,
    classifyRisk
} from "../src/engine/criticalNodes.js";

import {
    calculateResilience
} from "../src/engine/resilience.js";

const node = id => ({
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

describe("Critical component analysis", () => {

    it("handles an empty graph", () => {
        expect(
            analyzeCriticalNodes([], [])
        ).toEqual([]);
    });

    it("analyzes a single component", () => {
        const result = analyzeCriticalNodes(
            [node("A")],
            []
        );

        expect(result).toHaveLength(1);
        expect(result[0].blastRadius).toBe(100);
    });

    it("ranks the most impactful component first", () => {
        const result = analyzeCriticalNodes(
            [node("A"), node("B"), node("C")],
            [
                edge("A", "B"),
                edge("B", "C")
            ]
        );

        expect(result[0].nodeId).toBe("C");
        expect(result[0].blastRadius).toBe(100);
        expect(result[0].rank).toBe(1);
    });

    it("identifies single points of failure", () => {
        const result = analyzeCriticalNodes(
            [node("A"), node("B")],
            [edge("A", "B")]
        );

        expect(
            result.find(n => n.nodeId === "B")
                .isSinglePointOfFailure
        ).toBe(true);
    });

    it("does not classify isolated nodes as SPOFs", () => {
        const result = analyzeCriticalNodes(
            [node("A"), node("B")],
            []
        );

        expect(
            result.every(
                n => !n.isSinglePointOfFailure
            )
        ).toBe(true);
    });

    it("recognizes redundant dependencies", () => {
        const result = analyzeCriticalNodes(
            [node("A"), node("B"), node("C")],
            [
                edge("A", "B", "redundant", "db"),
                edge("A", "C", "redundant", "db")
            ]
        );

        expect(
            result.find(n => n.nodeId === "B")
                .isSinglePointOfFailure
        ).toBe(false);
    });

    it("does not classify optional failures as SPOFs", () => {
        const result = analyzeCriticalNodes(
            [node("A"), node("B")],
            [edge("A", "B", "optional")]
        );

        expect(
            result.find(n => n.nodeId === "B")
                .isSinglePointOfFailure
        ).toBe(false);
    });

    it("classifies critical risk", () => {
        expect(classifyRisk(50)).toBe("critical");
    });

    it("classifies high risk", () => {
        expect(classifyRisk(25)).toBe("high");
    });

    it("classifies moderate risk", () => {
        expect(classifyRisk(10)).toBe("moderate");
    });

    it("classifies low risk", () => {
        expect(classifyRisk(9.99)).toBe("low");
    });

    it("does not mutate the original graph", () => {
        const nodes = [node("A"), node("B")];
        const edges = [edge("A", "B")];

        const before = JSON.stringify({
            nodes,
            edges
        });

        analyzeCriticalNodes(nodes, edges);

        expect(
            JSON.stringify({ nodes, edges })
        ).toBe(before);
    });

    it("handles circular dependencies", () => {
        const result = analyzeCriticalNodes(
            [node("A"), node("B")],
            [
                edge("A", "B"),
                edge("B", "A")
            ]
        );

        expect(
            result.every(n => n.blastRadius === 100)
        ).toBe(true);
    });

});

describe("Infrastructure resilience", () => {

    it("returns null for empty infrastructure", () => {
        expect(
            calculateResilience([]).score
        ).toBeNull();
    });

    it("calculates average blast radius", () => {
        const result = calculateResilience([
            { blastRadius: 50 },
            { blastRadius: 25 },
            { blastRadius: 25 }
        ]);

        expect(result.averageBlastRadius)
            .toBe(33.33);
    });

    it("calculates resilience score correctly", () => {
        const result = calculateResilience([
            { blastRadius: 50 },
            { blastRadius: 25 },
            { blastRadius: 25 }
        ]);

        expect(result.score).toBe(66.67);
        expect(result.level).toBe("moderate");
    });

    it("calculates worst-case blast radius", () => {
        const result = calculateResilience([
            { blastRadius: 10 },
            { blastRadius: 80 },
            { blastRadius: 20 }
        ]);

        expect(result.worstCaseBlastRadius)
            .toBe(80);
    });

    it("counts single points of failure", () => {
        const result = calculateResilience([
            {
                blastRadius: 50,
                isSinglePointOfFailure: true
            },
            {
                blastRadius: 25,
                isSinglePointOfFailure: false
            }
        ]);

        expect(result.singlePointsOfFailure)
            .toBe(1);
    });

    it("returns zero resilience for total failure", () => {
        const result = calculateResilience([
            { blastRadius: 100 }
        ]);

        expect(result.score).toBe(0);
        expect(result.level).toBe("critical");
    });

    it("recognizes strong resilience", () => {
        const result = calculateResilience([
            { blastRadius: 10 },
            { blastRadius: 20 }
        ]);

        expect(result.score).toBe(85);
        expect(result.level).toBe("strong");
    });

});