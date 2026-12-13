import { performance } from "node:perf_hooks";

import {
    runSimulation
} from "../src/engine/index.js";


// ============================================
// BENCHMARK CONFIGURATION
// ============================================

const componentCount = 100;
const dependencyCount = 500;
const iterations = 1000;
const warmupIterations = 50;
const targetP95Ms = 100;


// ============================================
// GENERATE INFRASTRUCTURE NODES
// ============================================

const nodes = Array.from(
    { length: componentCount },
    (_, index) => ({
        id: `N${index}`,
        type: "backend",

        position: {
            x: index * 10,
            y: 0
        },

        data: {
            label: `Component ${index}`,
            description: ""
        }
    })
);


// ============================================
// GENERATE INFRASTRUCTURE DEPENDENCIES
// ============================================

const edges = [];

for (
    let source = 0;
    source < nodes.length &&
    edges.length < dependencyCount;
    source++
) {

    for (
        let target = source + 1;
        target < nodes.length &&
        edges.length < dependencyCount;
        target++
    ) {

        edges.push({
            id: `E${edges.length}`,

            source: nodes[source].id,

            target: nodes[target].id,

            data: {
                dependencyType: "mandatory",
                groupId: null
            }
        });
    }
}


// ============================================
// BENCHMARK INITIALISATION
// ============================================

const durations = [];

const failedNodeIds = ["N99"];

console.log("========================================");
console.log("CASCADE SIMULATION ENGINE BENCHMARK");
console.log("========================================");

console.log("Components:", nodes.length);
console.log("Dependencies:", edges.length);
console.log("Iterations:", iterations);
console.log("Warm-up iterations:", warmupIterations);
console.log("Target P95 latency:", targetP95Ms, "ms");

console.log("========================================");


// ============================================
// WARM UP JAVASCRIPT RUNTIME
// ============================================

console.log("Warming up simulation engine...");

for (let i = 0; i < warmupIterations; i++) {

    runSimulation(
        nodes,
        edges,
        failedNodeIds
    );
}

console.log("Warm-up completed.");


// ============================================
// EXECUTE PERFORMANCE BENCHMARK
// ============================================

console.log("Running benchmark...");

for (let i = 0; i < iterations; i++) {

    const start = performance.now();

    runSimulation(
        nodes,
        edges,
        failedNodeIds
    );

    const end = performance.now();

    durations.push(end - start);
}

console.log("Benchmark completed.");


// ============================================
// SORT EXECUTION DURATIONS
// ============================================

durations.sort((a, b) => a - b);


// ============================================
// CALCULATE PERFORMANCE METRICS
// ============================================

// Average execution time

const average = durations.reduce(
    (sum, value) => sum + value,
    0
) / iterations;


// Minimum execution time

const minimum = durations[0];


// Maximum execution time

const maximum = durations[durations.length - 1];


// P50 latency (Median)

const p50Index = Math.ceil(
    iterations * 0.50
) - 1;

const p50 = durations[p50Index];


// P95 latency

const p95Index = Math.ceil(
    iterations * 0.95
) - 1;

const p95 = durations[p95Index];


// P99 latency

const p99Index = Math.ceil(
    iterations * 0.99
) - 1;

const p99 = durations[p99Index];


// Total measured execution time

const totalTime = durations.reduce(
    (sum, value) => sum + value,
    0
);


// ============================================
// PERFORMANCE TARGET VALIDATION
// ============================================

const benchmarkPassed = p95 < targetP95Ms;


// ============================================
// DISPLAY BENCHMARK RESULTS
// ============================================

console.log("\n========================================");
console.log("CASCADE PERFORMANCE BENCHMARK REPORT");
console.log("========================================");

console.table({

    components: nodes.length,

    dependencies: edges.length,

    iterations: iterations,

    warmupIterations: warmupIterations,

    averageMs: average.toFixed(3),

    minimumMs: minimum.toFixed(3),

    maximumMs: maximum.toFixed(3),

    p50Ms: p50.toFixed(3),

    p95Ms: p95.toFixed(3),

    p99Ms: p99.toFixed(3),

    totalExecutionMs: totalTime.toFixed(3),

    targetP95Ms: targetP95Ms,

    status: benchmarkPassed
        ? "PASS"
        : "FAIL"
});


// ============================================
// FINAL BENCHMARK STATUS
// ============================================

console.log("========================================");
console.log("PERFORMANCE TARGET VERIFICATION");
console.log("========================================");

console.log(
    `Target P95 Latency: < ${targetP95Ms} ms`
);

console.log(
    `Actual P95 Latency: ${p95.toFixed(3)} ms`
);

if (benchmarkPassed) {

    console.log(
        "✅ PASS - Performance target achieved."
    );

} else {

    console.log(
        "❌ FAIL - Performance target exceeded."
    );

    process.exitCode = 1;
}

console.log("========================================");