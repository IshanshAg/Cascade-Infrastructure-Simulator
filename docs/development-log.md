# Development log

[Documentation](README.md) · [Consolidated verification evidence](testing-report.md)

Each section describes the project at that phase. Later phases supersede earlier limitations. For example, Phase 9 introduced transactional deletion. The test report separates recorded outcomes from the [test plan](testing-plan.md).

## Phase 1 — Scope and design

Define the owner workflow, model dependency direction and keep propagation independent of HTTP and storage. See the [architecture review](code0/activity-01-Architecture-Review.md).

## Phase 2 — Environment Setup

### Implementation

- Initialized the React frontend using Vite.
- Configured the Express backend.
- Added MongoDB connection configuration.
- Configured environment variables and security middleware.
- Implemented the API health endpoint.
- Configured frontend-to-backend communication using Axios.
- Added root-level development and testing scripts.
- Added initial API tests using Vitest and Supertest.

### Known Limitations

Authentication, project management and the simulation engine have not been implemented yet.

The current frontend is a temporary connectivity verification screen.

## Phase 3 — Database Models and Authentication

### Implementation

- Created Mongoose models for users, projects and simulations.
- Added database indexes for user email and project and simulation queries.
- Implemented user registration, login, logout and session retrieval.
- Added password hashing and JWT-based authentication.
- Implemented authentication middleware and request validation.
- Added authentication rate limiting and request origin checks.
- Created React login and registration pages.
- Implemented authentication state management using Zustand.
- Added protected frontend routes and session restoration.
- Added an initial authenticated project dashboard.
- Created automated authentication integration tests.

### Known Limitations

- Password recovery and email verification are not implemented.
- Logout clears the browser cookie but does not revoke previously issued JWTs.
- Rate limiting uses in-memory storage.
- Project management functionality is not yet implemented.
- Simulation result validation will be finalized with the simulation engine.

## Phase 4 — Project Management

### Implementation

- Implemented authenticated project CRUD endpoints.
- Added owner-scoped database queries.
- Added MongoDB identifier validation.
- Implemented graph validation using Zod.
- Added infrastructure graph persistence.
- Added associated simulation history cleanup during project deletion.
- Implemented frontend project API services.
- Added project state management using Zustand.
- Created project cards and create, edit and delete dialogs.
- Added project search, sorting and dashboard statistics.
- Implemented the initial infrastructure Studio route.
- Added graph validation unit tests and project API integration tests.

### Known Limitations

- The interactive infrastructure editor has not yet been implemented.
- Project listing does not currently support pagination.
- Graph updates do not use optimistic concurrency control.
- Project deletion and simulation cleanup are not transactional.
- Project dialogs require further keyboard accessibility testing.
- Failure simulation and infrastructure analytics are pending.

## Phase 5 — Interactive Infrastructure Graph Editor

### Implementation

- Integrated React Flow into the protected infrastructure Studio.
- Created twelve infrastructure component types.
- Implemented custom infrastructure nodes.
- Added drag-and-drop and click-based component creation.
- Implemented directed dependency connections.
- Added component and dependency configuration panels.
- Implemented mandatory, optional and redundant dependency styling.
- Added graph state management using Zustand.
- Implemented graph serialization and explicit persistence.
- Added unsaved changes tracking and navigation warnings.
- Added zoom controls, minimap and grid snapping.
- Added frontend graph utility tests.
- Updated root testing scripts to include frontend and backend tests.

### Known Limitations

- The infrastructure editor is desktop-first.
- Undo and redo are not implemented.
- Automatic graph layout is not implemented.
- Concurrent graph updates use last-write-wins behavior.
- Unsaved changes protection does not cover every client-side navigation path.
- Component types cannot currently be changed after creation.
- Failure simulation and cycle analysis are not yet implemented.

## Phase 6 — Failure Simulation Engine and APIs

### Implementation

- Implemented graph construction using adjacency maps.
- Implemented queue-based failure propagation.
- Added mandatory, optional and redundant dependency evaluation.
- Implemented component state precedence.
- Added support for multiple simultaneous failures.
- Implemented circular dependency detection using DFS.
- Added blast radius and availability metrics.
- Implemented recovery through fresh simulation execution.
- Added authenticated simulation and cycle detection endpoints.
- Added project ownership and request validation.
- Added automated simulation engine tests.
- Added simulation performance benchmarking.

### Known Limitations

- Simulation operates on saved infrastructure rather than unsaved frontend changes.
- Dependency relationships are deterministic.
- Capacity constraints and partial resource failures are not modelled.
- Circular dependency analysis reports DFS-discovered cycle paths rather than every possible cycle.
- Propagation transitions represent algorithmic state changes rather than real-world failure timestamps.
- Simulation results are not yet persisted as historical scenarios.
- Simulation does not interact with real cloud infrastructure.

## Phase 7 — Simulation Interface and Recovery Analysis

### Implementation

- Implemented a dedicated Simulation Lab.
- Integrated the backend simulation API.
- Added interactive component failure selection.
- Added single and multiple component failure scenarios.
- Implemented color-coded component status overlays.
- Added affected dependency visualization.
- Implemented blast radius and availability metrics.
- Added propagation transitions and component failure explanations.
- Implemented individual and complete recovery controls.
- Added recovery comparison metrics.
- Integrated navigation from the Infrastructure Studio.
- Added simulation utility tests.

### Known Limitations

- Simulation results are maintained in memory and are not yet persisted.
- Refreshing the workspace resets the active scenario.
- Dependency animation indicates affected relationships rather than exact causal event timing.
- The workspace is optimized for desktop screens.
- Simulation uses the saved infrastructure graph.
- Concurrent modifications from another browser session may require reloading the workspace.
- Recovery comparisons describe deterministic model states rather than real-world recovery time.

## Phase 8 — Analytics, Resilience Scoring and Simulation History

### Implementation

- Implemented single-component failure analysis.
- Added critical component ranking.
- Added modelled single point of failure detection.
- Implemented infrastructure resilience scoring.
- Added dependency and risk distribution analytics.
- Developed analytics dashboard using Recharts.
- Finalized the Simulation database model.
- Implemented backend-generated graph snapshots.
- Added scenario creation, retrieval, listing and deletion.
- Implemented paginated simulation history.
- Added historical scenario replay.
- Implemented side-by-side scenario comparison.
- Added graph configuration comparison.
- Added analytics engine and history utility tests.
- Extended API integration tests.

### Known Limitations

- Resilience scoring assumes equally weighted individual component failures.
- Failure probabilities, component capacities and real-world traffic are not modelled.
- Risk classification thresholds are application-defined heuristics.
- Analytics are calculated synchronously on request.
- Scenario saving recomputes the simulation using the currently saved graph.
- Historical replay displays stored results rather than reexecuting the engine.
- Scenario comparison is descriptive rather than a statistical reliability analysis.
- Simulation history does not currently enforce a per-project storage quota.
- Project and scenario deletion are separate database operations unless transactional cleanup is implemented.

## Phase 9 — Final Testing, Security and UI Refinement

### Implementation

- Centralized environment configuration validation.
- Improved server startup and graceful shutdown.
- Added API and simulation rate limiting.
- Strengthened authenticated request origin validation.
- Improved server error handling.
- Reviewed authentication cookie and JWT security.
- Added transactional project deletion.
- Added graph fingerprints to prevent stale simulation saving.
- Defined security integration checks. The recorded run had an empty dedicated security suite.
- Added maximum-size graph performance benchmarks.
- Implemented a global frontend error boundary.
- Added reusable loading and error states.
- Added a dedicated 404 page.
- Improved expired-session handling.
- Standardized interface colors and accessibility styles.
- Checked keyboard workflows with simulated API responses. Live end-to-end testing remains open.
- Conducted the final Code0 review.

### Documentation

- Security architecture
- Testing report
- Known limitations
- Code0 final review and independent evaluation

## Phase 10 — Deployment

Configure Express to serve the production React build after API routes. Install client development dependencies during the Render build. Add stage-specific startup diagnostics. The last run identified a MongoDB URI validation failure before database access. See the [deployment guide](deployment.md).
