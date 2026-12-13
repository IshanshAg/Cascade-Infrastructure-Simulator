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

Failed > Unavailable > Degraded > Operational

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

These are deterministic model-based metrics rather than measured production reliability statistics.

### Persistence

Simulation execution is read-only. The original infrastructure graph is not modified by simulation results.

Simulation history persistence is implemented separately.