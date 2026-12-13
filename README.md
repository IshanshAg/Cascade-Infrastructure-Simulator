# CASCADE

### Infrastructure Failure & Dependency Impact Simulator

**Understand what breaks before it breaks.**

Cascade is a full-stack infrastructure modelling and failure simulation platform that helps users understand how component failures propagate through interconnected systems.

Built using the MERN stack, Cascade combines interactive graph modelling, deterministic failure simulation, recovery analysis and infrastructure resilience assessment.

## Live Demo

- Application: [Insert deployed application URL]
- Demonstration video: [Insert demonstration video URL]

## Problem Statement

Modern software systems depend on multiple interconnected services, databases, caches, external APIs and infrastructure components.

A failure in one component can affect several dependent services, making it difficult to understand the complete impact of an infrastructure outage.

Cascade provides a visual environment for modelling these dependencies and evaluating failure scenarios before they occur.

## Core Features

### Authentication and Project Management

- Secure user registration and authentication.
- Personal infrastructure workspaces.
- Project creation, editing, deletion, searching and sorting.
- Owner-scoped resource authorization.

### Infrastructure Studio

- Interactive drag-and-drop graph editor.
- Multiple infrastructure component types.
- Mandatory, optional and redundant dependencies.
- Graph validation and circular dependency detection.
- Persistent infrastructure models.

### Failure Simulation

- Single and multiple component failure scenarios.
- Cascading dependency impact analysis.
- Operational, degraded, unavailable and failed component states.
- Blast radius and infrastructure availability metrics.
- Component recovery analysis.

### Infrastructure Analytics

- Critical component ranking.
- Single points of failure identification.
- Model-based resilience scoring.
- Infrastructure risk visualization.

### Simulation History

- Persistent simulation scenarios.
- Historical graph snapshots.
- Scenario replay.
- Comparative failure analysis.

## Screenshots

### Dashboard

![Dashboard](screenshots/02-dashboard.png)

### Infrastructure Studio

![Infrastructure Studio](screenshots/03-infrastructure-studio.png)

### Failure Simulation

![Failure Simulation](screenshots/04-failure-simulation.png)

### Infrastructure Analytics

![Analytics](screenshots/06-analytics.png)

### Scenario Comparison

![Scenario Comparison](screenshots/08-scenario-comparison.png)

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Graph visualization | React Flow |
| State management | Zustand |
| Data visualization | Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt, HttpOnly cookies |
| Validation | Zod |
| HTTP client | Axios |
| Testing | Vitest, Supertest, MongoDB Memory Server |
| Development assistance | Code0 |
| Version control | Git, GitHub |
| Deployment | Render |

## System Architecture

```text
React Frontend
      |
      | REST API
      v
Express Application
      |
      +-- Authentication
      +-- Project Management
      +-- Simulation Engine
      +-- Analytics Engine
      +-- Simulation History
      |
      v
MongoDB Atlas
```

The simulation engine is separated from HTTP controllers and database operations, allowing graph algorithms to be tested independently.

## Simulation Model

Infrastructure is represented as a directed dependency graph.

An edge A → B indicates that component A depends on component B.

### Dependency Types

- Mandatory: Failure or unavailability of the dependency makes the dependent component unavailable.
- Optional: Failure or unavailability of the dependency degrades the dependent component.
- Redundant: The dependent component becomes unavailable only when every dependency in the same redundancy group is failed or unavailable.

### Component States

- Operational
- Degraded
- Unavailable
- Failed

The simulation engine evaluates dependency relationships using graph traversal and monotonic state propagation.

Circular dependencies are detected and reported without allowing infinite simulation loops.

### Blast Radius

```text
Blast Radius =
(Failed + Unavailable + Degraded Components)
 / Total Components × 100
```

### Resilience Score

```text
Resilience Score =
100 - Average Single-Component Failure Blast Radius
```

The resilience score is a deterministic indicator of modelled infrastructure impact, not a prediction of actual uptime or SLA compliance.

## Project Structure

```text
Cascade/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/
│   │   └── utils/
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── engine/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   ├── tests/
│   └── server.js
├── docs/
├── screenshots/
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 22.12 or a compatible tested version.
- npm.
- MongoDB Atlas account or compatible MongoDB replica set.
- Git.

### Installation

```bash
git clone https://github.com/IshanshAg/Cascade-Infrastructure-Simulator.git
cd Cascade

npm install
npm run setup
```

If Git creates a directory named Cascade-Infrastructure-Simulator, navigate to that directory instead.

### Environment Configuration

Create `server/.env` using `server/.env.example` as a reference.

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

### Run the Application

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health endpoint: http://localhost:5000/api/v1/health

### Production Build

```bash
npm run build:production
npm start
```

Configure production environment variables, HTTPS hosting and the appropriate frontend origin before starting the production deployment.

## Testing

Run automated tests:

```bash
npm test --prefix server
npm test --prefix client
```

Run frontend linting:

```bash
npm run lint --prefix client
```

Generate the production build:

```bash
npm run build
```

### Test Results

| Verification | Result |
|---|---|
| Backend automated tests | Insert actual result |
| Frontend automated tests | Insert actual result |
| Production build | Insert actual result |
| ESLint | Insert actual result |
| Manual functional testing | Insert actual result |

Detailed testing procedures and measured performance results are available in `docs/testing-report.md`.

## Security

- bcrypt password hashing.
- JWT authentication using HttpOnly cookies.
- Project ownership authorization.
- Request validation using Zod.
- HTTP security headers.
- Request origin validation.
- API rate limiting.
- Transactional project deletion.
- Environment-based secret management.

See `docs/security.md` for implementation details and limitations.

## Code0 Development Experience

Code0 was used as an AI-assisted development tool during the implementation and review of Cascade.

The development records document the actual prompts, recommendations, independent evaluation, accepted and rejected suggestions, implementation changes and verification outcomes.

Detailed records:

- [Code0 Development Experience](docs/code0-experience.md)
- [Code0 Activity Records](docs/code0/)

## Additional Documentation

- [Requirements](docs/requirements.md)
- [System Architecture](docs/architecture.md)
- [API Design](docs/api-design.md)
- [Testing Plan](docs/testing-plan.md)
- [Testing Report](docs/testing-report.md)
- [Security Architecture](docs/security.md)
- [Known Limitations](docs/known-limitations.md)
- [Development Log](docs/development-log.md)

## Known Limitations

- Infrastructure models are limited to 100 components and 500 dependencies.
- Cascade does not perform live infrastructure monitoring.
- Network latency, traffic volume, capacity and probabilistic failures are not modelled.
- Resilience scoring does not represent actual production uptime.
- Collaborative infrastructure editing is not supported.
- The graph editor is primarily designed for desktop and laptop usage.

## Future Enhancements

- Real-time infrastructure monitoring integrations.
- Capacity-aware failure simulation.
- Probabilistic failure modelling.
- Collaborative infrastructure editing.
- Distributed simulation processing.
- Infrastructure-as-code import.

## Author

**Ishansh Agarwal**

Data Science and Engineering  
Manipal University Jaipur

GitHub: https://github.com/IshanshAg

Developed as part of the Frigga Cloud Software Developer Intern technical assessment.

## License

MIT License