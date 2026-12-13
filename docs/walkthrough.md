# Walkthrough · What happens when both databases fail?

[Documentation](README.md) · [Engine rules](architecture.md)

## 1. Build the project

Create a disposable project in the dashboard. Open Studio and add the eight components shown below. An arrow points **from the caller to its dependency**. Failure impact travels in the opposite direction.

```mermaid
flowchart TD
    W[Web Application] --> G[API Gateway]
    G --> O[Order Service]
    G --> A[Auth Service]
    O --> P[Payment Service]
    O -->|redundant| D[Primary Db]
    O -->|redundant| R[Replica DB]
    O -. optional .-> C[Redis Cache]
```

Use mandatory dependencies for all unlabeled arrows. Set both database edges to **redundant** with the exact same group ID, `database`. Set the Redis edge to **optional**. Confirm eight components and seven dependencies, then save the graph.

## 2. Run independent experiments

Open Simulation. Clear previous failures before each row, select the listed components and run the simulation.

| Direct failures | Expected effect | Blast radius |
|---|---|---:|
| None | All eight operational | 0% |
| Primary Db | Replica DB still satisfies the group | 12.5% |
| Redis Cache | Order Service degrades and remains available to API Gateway | 25% |
| Both databases | Order Service, API Gateway and Web Application become unavailable | 62.5% |

In the last case, two direct failures plus three unavailable dependents give **5 ÷ 8 × 100 = 62.5%**. Auth Service, Payment Service and Redis Cache remain operational because the model propagates dependency loss toward callers.

## 3. Verify historical replay

1. Save the applied two-database result as **Database Cluster Outage**.
2. Return to Studio, add one disconnected backend and save.
3. Open History and replay the saved scenario. Expect eight components and 62.5% impact.
4. Open current Analytics. Expect nine components. A new dual-database run would affect five of nine, approximately 55.56%.
5. Remove the temporary backend, save and run a baseline to restore the demo.

If the graph changes between running and saving a scenario, reload it and run again. The server checks the saved graph fingerprint.
