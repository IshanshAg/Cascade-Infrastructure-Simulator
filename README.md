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

## Technology Stack

- React.js
- Node.js
- Express.js
- MongoDB
- React Flow

## Project Status

Currently under development.

## Documentation

- [Requirements](docs/requirements.md)
- [Architecture](docs/architecture.md)
- [API Design](docs/api-design.md)
- [Testing Plan](docs/testing-plan.md)
- [Code0 Development Experience](docs/code0-experience.md)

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
npm test
```

### Production Build

```bash
npm run build
```