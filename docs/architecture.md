# Architecture and simulation model

[Documentation](README.md) · [API reference](api-design.md) · [Worked example](walkthrough.md)

## Request flow

```mermaid
flowchart LR
    A[React and Zustand] --> B[Express API]
    B --> C[Project services]
    C --> D[(MongoDB)]
    C --> E[Simulation engine]
```

React Flow renders the graph. Express handles request validation and session checks. Services load the owner's project and pass plain graph data to the engine. MongoDB stores users, projects and saved scenarios separately. This separation lets tests run the engine without a database.

## Infrastructure Graph Editor

The infrastructure editor uses React Flow to represent infrastructure components as directed graph nodes and their dependencies as edges.

### Frontend Components

| Component | Responsibility |
|---|---|
| Studio | Workspace composition and project loading |
| StudioToolbar | Navigation, save operations and viewport controls |
| ComponentPalette | Component discovery and creation |
| GraphCanvas | Graph rendering and user interaction |
| InfrastructureNode | Custom infrastructure component representation |
| PropertiesPanel | Node and dependency configuration |
| Graph Store | Graph state, selection and persistence |
| Graph Utilities | Serialization, edge styling and connection validation |

### Graph Persistence

Graph changes are maintained in frontend state until the user explicitly saves the infrastructure.

The graph serialization utility removes React Flow-specific presentation properties before sending the graph to the backend.

The backend validates the graph using Zod and replaces the stored nodes and edges in the corresponding MongoDB project document.

### Dependency Representation

An edge from component A to component B indicates that A depends on B.

Three dependency types are supported:

- Mandatory: a required dependency.
- Optional: a non-essential dependency.
- Redundant: an alternative dependency within a named group.

### Graph Constraints

- Maximum 100 components.
- Maximum 500 dependencies.
- Unique node and edge identifiers.
- No self-loops.
- No duplicate directed connections.
- Valid source and target references.
- Circular dependencies are permitted.

### State Management

Zustand manages graph state independently of the dashboard project store.

A revision counter tracks graph modifications during asynchronous save requests.

Graph changes are not automatically persisted. The user is warned before leaving through the Studio back button or refreshing the page when unsaved changes exist.

## Failure Simulation Engine

The simulation engine is implemented as an independent JavaScript module without dependencies on Express or MongoDB.

### Engine Modules

| Module | Responsibility |
|---|---|
| graph.js | Graph construction, adjacency maps and component states |
| propagation.js | Queue-based failure propagation and dependency evaluation |
| cycleDetection.js | DFS-based circular dependency detection |
| metrics.js | Blast radius and availability calculations |
| index.js | Simulation execution and result aggregation |

### Failure Propagation

Infrastructure components are represented as directed graph nodes.

An edge A → B indicates that component A depends on component B.

The engine constructs forward and reverse adjacency structures. Explicitly failed components are added to a processing queue. Their dependents are reevaluated according to mandatory, optional and redundant dependency rules.

Component states follow the precedence:

**Failed → Unavailable → Degraded → Operational** (highest priority first)

State transitions are monotonic during a simulation, ensuring termination even when circular dependencies exist.

### Dependency Rules

- Mandatory dependencies require the target component to remain available.
- Optional dependency failures degrade the source component.
- Redundant dependency groups require at least one available target.
- Degraded components are considered available.

### Recovery

Recovery is implemented by executing a fresh simulation with an updated set of directly failed components.

### Complexity

Graph construction requires O(V + E) time and space.

For mandatory-only dependencies, propagation is O(V + E).

Mixed dependency types require reevaluating outgoing dependencies when targets become unavailable. The current implementation has a worst-case propagation bound of O(V + E + Σd(v)²), where d(v) is the outgoing dependency count of component v.

DFS cycle detection uses O(V + E) traversal time, with additional costs for extracting and storing detected cycle paths.

### Metrics

Blast radius measures the percentage of failed, unavailable and degraded components.

Availability measures the percentage of operational and degraded components.

A degraded component counts toward both metrics. For example, one failed cache and one degraded service among eight components give 25% blast radius and 87.5% availability.

### Persistence

Simulation execution is read-only. The original infrastructure graph is not modified by simulation results.

Simulation history persistence is implemented separately.

## Simulation Workspace

The Simulation Lab provides an interactive, read-only representation of saved infrastructure graphs.

### Frontend Components

| Component | Responsibility |
|---|---|
| Simulation | Workspace composition and project initialization |
| SimulationToolbar | Simulation execution and navigation |
| SimulationCanvas | Infrastructure status visualization |
| SimulationNode | Component-level status representation |
| FailurePanel | Failure selection and recovery controls |
| SimulationMetrics | Blast radius and availability visualization |
| PropagationPanel | State transitions and failure explanations |
| Simulation Store | Failure selection, API execution and recovery state |
| Simulation Utilities | Graph overlays and recovery calculations |

### Simulation Workflow

1. Load the saved infrastructure graph.
2. Execute a baseline simulation.
3. Select one or more components for failure.
4. Submit selected component identifiers to the simulation API.
5. Display the returned component states and metrics.
6. Inspect propagation transitions and failure explanations.
7. Recover individual components or restore all components.

### State Isolation

Simulation state is maintained separately from infrastructure editor state.

The original infrastructure graph remains unchanged. Component statuses are applied as presentation overlays derived from the backend simulation response.

Pending failure selections are distinguished from applied simulation results.

### Recovery Analysis

Recovery is performed by executing a new simulation with a reduced set of directly failed components.

The previous and current simulation results are compared to calculate:

- Components with improved states.
- Blast radius reduction in percentage points.
- Availability improvement in percentage points.

### Navigation

Unsaved infrastructure changes must be saved before navigating from the Infrastructure Studio to the Simulation Lab.

## Infrastructure Analytics and Resilience

The analytics engine evaluates infrastructure risk by independently simulating the failure of every component in a project.

### Critical Component Analysis

Components are ranked according to their individual failure blast radius. Cascading unavailability is used as a secondary ranking criterion.

A modelled single point of failure is a component whose individual failure causes at least one other component to become unavailable.

### Risk Classification

- Critical: Blast radius greater than or equal to 50%.
- High: Blast radius greater than or equal to 25% and below 50%.
- Moderate: Blast radius greater than or equal to 10% and below 25%.
- Low: Blast radius below 10%.

### Resilience Score

The resilience score is calculated as 100 minus the average blast radius of all individual component failure simulations.

An empty infrastructure has no applicable resilience score.

The score is a deterministic structural risk indicator. It does not represent measured availability, failure probability, SLA compliance or production reliability.

### Computational Complexity

Critical component analysis executes one simulation per infrastructure component.

For mandatory-only dependency graphs, the propagation portion has a time complexity of O(V × (V + E)) across all individual failure simulations.

Mixed dependency types and cycle-path extraction introduce additional processing costs.

## Simulation History

On save, the server compares the simulation fingerprint with the current graph and rejects stale results. It computes the result itself.

Simulation scenarios are stored in a separate MongoDB collection.

Each scenario contains:

- Project identifier
- Scenario name and description
- Infrastructure graph snapshot
- Directly failed component identifiers
- Backend-generated simulation result
- Simulation engine version
- Creation and update timestamps

Historical replay uses the stored graph and simulation result rather than the current project graph.

History listing is paginated and excludes full graph snapshots.

All history operations enforce project ownership and scenario membership.

### Scenario Comparison

Two saved scenarios can be compared using blast radius, availability, direct failures and cascading impact.

A warning is displayed when scenarios use different infrastructure configurations or engine versions.
