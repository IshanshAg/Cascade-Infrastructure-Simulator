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