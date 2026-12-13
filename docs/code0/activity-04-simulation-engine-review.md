# Activity 04 — Simulation engine review

[Review journal](../code0-experience.md) · The following Code0 response includes incomplete pseudocode. The exact prompt was unavailable. See the [implemented rules](../architecture.md) for state precedence and metrics.

## 1. Correctness of Queue-Based Failure Propagation

### What to check in your engine

| Issue | How to spot it | Impact | Minimal fix |
|---|---|---|---|
| Missing initial failed set | Does the engine start with only the scenario's target nodes in the failed set, or does it inadvertently include others? | Wrong cascade size | Initialise failed = new Set(scenario.targetIds) explicitly |
| Queue processes nodes not yet failed | Are you pushing to the queue before confirming the node isn't already in failed? | Duplicate work, potential infinite loop | if (!failed.has(node)) { failed.add(node); queue.push(node) } |
| Dependency direction mix-up | A → B means A depends on B: failure of B should affect A. Your BFS follows reverse edges (who depends on the failed node). | Cascades propagate wrong direction | Verify: for each edge (u, v) where u depends on v, failure of v → u becomes degraded/failed |
| Optional vs mandatory not distinguished during propagation | Do you treat all incoming edges the same way? | Optional deps shouldn't cause failure if mandatory still alive | Track incoming edge types per node; only fail if all mandatory (or all optional, or all redundant) sources are failed |

### Minimal change

```typescript
// Engine sketch (correct direction)
function propagateFailed(graph, failedSet) {
  const deps = new Map(); // target -> [{ source, type }]
  for (const e of graph.edges) {
    if (!deps.has(e.target)) deps.set(e.target, []);
    deps.get(e.target).push({ source: e.source, type: e.dependencyType });
  }
  const queue = [...failedSet];
  while (queue.length) {
    const current = queue.shift();
    for (const { source, type } of (deps.get(current) || [])) {
      if (failed.has(source)) continue;
      // Determine if `source` should fail based on `type`
      const isMandatory = type === 'mandatory';
      const isOptional  = type === 'optional';
      const isRedundant = type === 'redundant';
      let shouldFail = false;
      if (isMandatory) shouldFail = true; // simplified: fail if any mandatory source gone
      if (isOptional && !failed.has(source)) shouldFail = false; // optional doesn't cause failure if present
      if (isRedundant) shouldFail = /* all redundant sources failed */;
      if (shouldFail) {
        failed.add(source);
        queue.push(source);
      }
    }
  }
  return failed;
}
```

## 2. Reevaluation of Redundancy Groups

### What to check

| Issue | How to spot it | Impact | Minimal fix |
|---|---|---|---|
| Redundancy group not grouped by identity | Are you comparing source IDs directly, or do you have a group ID? | Some nodes in a redundancy group fail prematurely / late | Store redundancyGroupId on edges; a node fails due to redundancy only when all edges with the same redundancyGroupId have their sources failed |
| Reevaluation after other failures | After a mandatory failure cascades, do you recheck redundant groups? | Redundancy groups may become relevant only after other failures | After each cascade step, iterate all pending redundant groups and reevaluate |
| Degraded nodes count as "still up" for redundancy | Do you treat degraded as failed or available? | Redundancy may incorrectly trigger | By your spec: "Degraded components are considered available to their dependents" → treat degraded as not failed for redundancy |

### Minimal change

Group edges by redundancyGroupId. After any node is added to failed, loop through groups and check: if (all edges in group have source in failed) → mark target as failed.

## 3. State Precedence & Termination with Circular Dependencies

### What to check

| Issue | How to spot it | Impact | Minimal fix |
|---|---|---|---|
| No visited set → infinite loop on cycles | BFS/queue without if (!failed.has(node)) guard | Engine never terminates | Always guard: if (failed.has(node)) continue before adding to queue |
| Circular mandatory deps: all nodes in cycle fail | If A→B (mandatory), B→A (mandatory), starting failure at A → both fail | Correct per your spec, but must be intentional | Test: circular mandatory dependency fails all nodes in cycle |
| Priority: mandatory over optional over redundant | When a node has mixed incoming types, which wins? | Wrong state (degraded vs failed) | Define rule: if any mandatory source is failed → node fails; else if any optional source is failed → node degraded; else if all redundant sources failed → node failed. This is a "hierarchy of precedence" |
| Termination detection | How do you know the fixed point is reached? | Unnecessary iterations | Stop when queue.isEmpty() or when a full iteration adds no new nodes to failed |

### Minimal change

Add a visited/failed guard and a changed flag:

```typescript
let changed = true;
while (changed) {
  changed = false;
  for (const node of graph.nodes) {
    if (failed.has(node.id)) continue;
    // compute new state based on incoming edges
    const newFailed = computeFailure(node, failed, graph.edges);
    if (newFailed && !failed.has(node.id)) {
      failed.add(node.id);
      changed = true;
    }
  }
}
```

This converges in O(V+E) iterations.

## 4. Algorithm Time & Space Complexity

| Metric | Expectation | How to verify |
|---|---|---|
| Time | O(V + E) per simulation run (each node/edge visited once) | Count operations: should scale linearly with graph size up to 100 nodes / 500 edges |
| Space | O(V + E) for adjacency + failed set + queue | Measure memory for 100-node graph; should be < few MB |

### What to check

Nested loops over all edges for each failed node → O(V·E) worst case. Fix: build reverse adjacency list once (as in the sketch above).
Storing full graph copies per simulation → unnecessary. Keep a failed Set and derive affected nodes from it.
Re‑computing from scratch each scenario vs incremental reevaluation: for 72h, start‑from‑scratch is fine; just ensure O(V+E).

### Minimal change

Build reverseAdj: Map<String, String[]> once per load: reverseAdj.get(target).push(source). Then propagation loops over reverseAdj.get(current) only.

## 5. Determinism & Preservation of the Original Graph

### What to check

| Concern | How to verify | Minimal fix |
|---|---|---|
| Original graph mutated | Does simulate(graph, scenario) modify graph.nodes or graph.edges? | Clone the graph at the engine entry: const copy = JSON.parse(JSON.stringify(graph)) or use a shallow copy with map |
| Non‑deterministic order | If you iterate Object.keys or unsorted sets, order may vary across JS engines | Sort node IDs before iterating, or use deterministic data structures |
| Scenario independence | Running sim A then sim B on same graph should leave graph unchanged | Ensure engine never writes to the input graph; always work on a clone |

### Minimal change

```typescript
export function simulate(graph: GraphType, scenario: ScenarioType): ResultType {
  const g = { nodes: graph.nodes.map(n => ({ ...n })), edges: [...graph.edges] }; // shallow clone
  // ... run propagation on `g` ...
  return result;
}
```

This costs negligible time for ≤100 nodes.

## 6. Missing Edge Cases in Automated Tests

| Edge case | Why it matters | Test idea |
|---|---|---|
| Isolated node (no incoming/outgoing edges) | Should be unaffected by any scenario | simulate({nodes:[{id:'x'}], edges:[]}, {targetIds:['x']}) → only 'x' failed |
| Scenario targets non‑existent node ID | Engine should not crash; should return nodes unaffected | simulate(graph, {targetIds:['nonexistent']}) → all nodes healthy |
| Empty graph | Edge case for API | simulate({nodes:[], edges:[]}, ...) → empty result |
| Self‑loop (A → A) | Depending on engine, may or may not cause failure | Test both behaviors, document which you support |
| Node with only optional incoming edges | Should never fail, only degrade if all optional sources fail | Verify degradation behavior |
| Redundancy group with 1 member | Single point of failure despite "redundant" label | Test that 1 redundant source failing → node fails |
| Mixed mandatory + optional + redundant incoming to one node | Hierarchy of precedence | Verify correct state (failed / degraded / healthy) |

### Minimal change

Add 8–10 Vitest/Jest tests covering the rows above. Use the engine's pure function API (no DB needed).

## 7. Accuracy of Blast Radius & Availability Metrics

| Metric | Definition (from your spec) | Potential inaccuracy | Check |
|---|---|---|---|
| Blast radius | % of graph affected = failed.size / totalNodes | If you count degraded as "affected" vs "still healthy", numbers differ | Ensure blastRadius = failed.size / graph.nodes.length where failed excludes degraded (or include them with a flag) |
| Availability | 1 - (failed.size / totalNodes) or weighted by criticality | May ignore that degraded nodes still serve traffic at reduced capacity | Decide: does "availability" = up-or-down, or include degraded? Adjust metric accordingly |
| Critical path impact | Boolean: does any critical node fail? | Define "critical" beforehand (e.g., leaf nodes, or nodes flagged in metadata) | Add isCritical(nodeId) helper; or let user pass a set of critical IDs |

### Minimal change

```typescript
const totalNodes = graph.nodes.length;
const failedCount = failed.size; // does NOT include degraded
const degradedCount = degraded.size;
const blastRadius = failedCount / totalNodes; // or (failedCount + degradedCount) / totalNodes if you count degraded
const availability = 1 - blastRadius; // or adjust
```

## 8. Potential Performance Improvements (low complexity)

| Improvement | Effort | Impact |
|---|---|---|
| Cache reverse adjacency list per project (if simulations run many times on same graph) | Low | Avoid rebuilding reverseAdj each scenario |
| Early exit when failed reaches a threshold (e.g., >50% nodes failed) | Low | Stop propagation early if user only cares about small‑scale cascades |
| Pre‑compute redundancy groups once per graph load | Medium | Makes each scenario O(1) per group reevaluation |
| Use typed arrays or Sets instead of Arrays for failed | Low | Faster has() checks |

### Minimal change for 72h

Build reverseAdj once when the graph loads (e.g., on POST /projects/:id/graph). Pass it to simulate() as a read‑only parameter. This gives you O(V+E) per scenario with almost no code change.

## Summary of Recommendations

| # | Area | Recommendation |
|---|---|---|
| 1 | Queue propagation | Build reverse adjacency list once; guard with if (!failed.has(node)); distinguish mandatory/optional/redundant edge types |
| 2 | Redundancy groups | Group edges by redundancyGroupId; reevaluate after each cascade step; treat degraded as available |
| 3 | Circular deps | Visited/failure set prevents infinite loops; define precedence (mandatory > optional > redundant) |
| 4 | Complexity | O(V+E) per simulation; clone graph at entry; avoid mutating original |
| 5 | Determinism | Clone input graph; sort iterates; no non‑deterministic data structures |
| 6 | Missing tests | Add 8–10 tests: isolated node, non‑existent target, empty graph, self‑loop, 1‑member redundancy, mixed precedence, etc. |
| 7 | Metrics accuracy | Decide whether degraded counts in blast radius/availability; formula should match your spec |
| 8 | Performance | Cache reverse adjacency; early‑exit optional; keep clones shallow |
