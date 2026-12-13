# Requirements and acceptance criteria

[Documentation](README.md) · [Test plan](testing-plan.md)

## User and problem

A developer investigating an outage needs to distinguish a failed service from the services that depend on it. Cascade models that distinction with a directed graph. Each authenticated owner manages private projects and saved scenarios.

## Functional scope

| ID | Capability | Acceptance criterion |
|---|---|---|
| F1 | Account and session | A user can register, sign in, restore a session and sign out. A request without a valid session cannot access a project. |
| F2 | Project lifecycle | Owners can create, list, edit and delete projects. A second account cannot read or change another owner's data. |
| F3 | Infrastructure Studio | Save component labels, types, positions and dependencies. Reopening a project restores the graph. Reject dangling links, duplicates and self-loops. |
| F4 | Failure simulation | Run zero, one or multiple failures. Show direct failures, unavailability, degradation, reasons and blast radius. Cyclic input terminates. |
| F5 | Recovery | Recalculate after removing failures. Clearing all failures returns a healthy baseline without changing the saved graph. |
| F6 | Analytics | Rank individual failures by impact and show resilience, dependency distribution and cycles. An empty graph has no applicable resilience score. |
| F7 | History | Save an applied result against its graph fingerprint. Reject stale saves. Support pagination, replay, comparison and deletion. Replay preserves the original snapshot. |

## Quality targets

| ID | Target | How to assess |
|---|---|---|
| Q1 | At most 100 components and 500 dependencies per project | Exercise both boundaries and reject the next item. |
| Q2 | Local simulation p95 below 100 ms and critical analysis p95 below 1,000 ms | Measure each operation separately on a 100-node, 500-edge fixture. |
| Q3 | Keyboard access and readable state changes | Check dialog focus, visible labels, recovery controls, status text and reduced motion. |
| Q4 | Safe deployment | Verify HTTPS cookies, exact allowed origin, API errors and direct navigation to nested client routes. |

These criteria describe intended behavior. See [recorded results](testing-report.md) for the evidence available against them. Live telemetry, probabilistic modeling and collaborative editing fall outside [the current scope](known-limitations.md).
