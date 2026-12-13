# Cascade

Infrastructure Failure and Dependency Impact Simulator

Cascade is a MERN stack application designed to help developers model infrastructure dependencies and understand the impact of component failures.

The application provides an interactive graph editor, deterministic failure simulation, blast radius analysis and infrastructure resilience evaluation.

## Planned Features

- Interactive infrastructure graph editor
- Component and dependency management
- Cascading failure simulation
- Critical component analysis
- Circular dependency detection
- Simulation history
- User registration and authentication
- Personal infrastructure workspaces
- Project creation, editing and deletion
- Project search and sorting
- Dashboard infrastructure statistics
- Owner-based project authorization
- Infrastructure graph persistence
- Graph integrity validation
- Interactive infrastructure graph editor
- Drag-and-drop infrastructure components
- Twelve configurable component types
- Directed dependency modelling
- Mandatory, optional and redundant dependencies
- Redundancy group configuration
- Interactive graph zooming and navigation
- Component and dependency property editing
- Explicit graph saving and unsaved changes tracking
- Frontend and backend graph validation
- Deterministic infrastructure failure simulation
- Queue-based cascading failure propagation
- Single and multiple component failure scenarios
- Mandatory, optional and redundant dependency evaluation
- Circular dependency detection
- Blast radius and availability calculations
- Component-level failure explanations
- Recovery simulation
- Authenticated simulation REST APIs
- Automated simulation engine testing
- Simulation performance benchmarking
- Interactive infrastructure Simulation Lab
- Single and multiple component failure selection
- Real-time visualization of simulated component states
- Blast radius and availability dashboard
- Cascading failure propagation log
- Component-level failure explanations
- Circular dependency warnings
- Individual component recovery
- Complete infrastructure recovery
- Before-and-after recovery metrics
- Read-only simulation overlays
- Critical infrastructure component identification
- Single point of failure analysis
- Infrastructure resilience scoring
- Component failure impact ranking
- Dependency and risk distribution analytics
- Interactive Recharts analytics dashboard
- Persistent simulation scenarios
- Immutable historical graph snapshots
- Paginated simulation history
- Read-only historical scenario replay
- Side-by-side scenario comparison

## Technology Stack

- React.js
- Node.js
- Express.js
- MongoDB
- React Flow

## Project Status

Currently under development.

## Simulation Benchmark

The simulation engine can be benchmarked using a synthetic
infrastructure graph containing 100 components and
500 dependencies.

Run the benchmark:

npm run benchmark --prefix server

Benchmark results:

- Iterations: 1000
- Average execution time: [Actual result]
- P95 execution time: [Actual result]
- Maximum execution time: [Actual result]

## Running a Failure Simulation

1. Create an infrastructure project.
2. Add components and configure their dependencies in the Infrastructure Studio.
3. Save the infrastructure graph.
4. Open the Simulation Lab using the Simulate button.
5. Select one or more components to fail.
6. Run the simulation.
7. Inspect component states, blast radius and propagation results.
8. Recover individual components or restore the complete infrastructure.

Simulation results do not modify the original infrastructure graph.

## Infrastructure Resilience

Cascade evaluates the structural resilience of an infrastructure model by independently simulating the failure of every component.

Resilience Score = 100 - Average Single-Failure Blast Radius

The score provides a deterministic comparison of modelled infrastructure configurations. It is not a measured uptime or SLA guarantee.

## Documentation

- [Requirements](docs/requirements.md)
- [Architecture](docs/architecture.md)
- [API Design](docs/api-design.md)
- [Testing Plan](docs/testing-plan.md)
- [Code0 Development Experience](docs/code0-experience.md)
- ![Infrastructure Studio](screenshots/infrastructure-studio.png)
- ![Failure Simulation](screenshots/simulation-cascade.png)
- ![Recovery Analysis](screenshots/simulation-recovery.png)
- ![Analytics Dashboard](screenshots/analytics-dashboard.png)
- ![Simulation History](screenshots/simulation-history.png)
- ![Scenario Comparison](screenshots/scenario-comparison.png)

## Local Development

### Prerequisites

- Node.js 22.12+ or 24 LTS
- npm
- MongoDB Atlas account or local MongoDB instance

### Installation

Install root and application dependencies:

```bash
npm install
npm run setup
```

Create environment files using `server/.env.example` and `client/.env.example` as references.

Configure the MongoDB connection string and JWT secret in `server/.env`.

### Running the Application

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health endpoint: http://localhost:5000/api/v1/health

### Testing

```bash
## Testing

Run all frontend and backend tests:

npm test

Run backend tests independently:

npm run test:server

Run frontend tests independently:

npm run test:client
```

### Production Build

```bash
npm run build
```