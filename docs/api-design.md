# REST API reference

[Documentation](README.md) · [Security model](security.md)

Use JSON under `/api/v1`. Check service health with `GET /api/v1/health`. Keep session cookies between requests and send the configured `Origin` on authenticated POST, PUT, PATCH and DELETE requests. The examples use illustrative identifiers. Replace them with IDs from your project.

Project retrieval returns `data.project`. The graph is under `data.project.nodes` and `data.project.edges`. A simulation returns its result directly under `data`. A saved scenario exposes `data.graphSnapshot` and `data.result`.

## Authentication API

Base URL: `/api/v1/auth`

Authentication uses signed JWT tokens stored in HTTP-only cookies. Passwords are hashed using bcrypt with 12 salt rounds.

| Method | Endpoint | Description |
|---|---|---|
| POST | /register | Create a user account and session |
| POST | /login | Authenticate an existing user |
| GET | /me | Retrieve the authenticated user |
| POST | /logout | Clear the authentication cookie |

### Registration Request

```json
{
    "name": "Example User",
    "email": "user@example.com",
    "password": "ExamplePassword123"
}
```

### Login Request

```json
{
    "email": "user@example.com",
    "password": "ExamplePassword123"
}
```

### Successful Authentication Response

```json
{
    "success": true,
    "data": {
        "user": {
            "id": "user_id",
            "name": "Example User",
            "email": "user@example.com",
            "createdAt": "timestamp"
        }
    }
}
```

### Error Codes

| Status | Code | Description |
|---|---|---|
| 400 | VALIDATION_ERROR | Invalid request data |
| 401 | INVALID_CREDENTIALS | Incorrect email or password |
| 401 | UNAUTHORIZED | Authentication required |
| 401 | INVALID_SESSION | Invalid or expired token |
| 403 | INVALID_ORIGIN | Request origin is not allowed |
| 409 | EMAIL_EXISTS | Email is already registered |
| 429 | TOO_MANY_REQUESTS | Authentication rate limit exceeded |

### Security Measures

- Password hashing using bcrypt.
- HTTP-only authentication cookies.
- Secure cookies in production.
- SameSite cookie restrictions.
- Request origin validation.
- Authentication rate limiting.
- Zod request validation.
- Password hashes excluded from API responses.

### Limitations

Password recovery, email verification, refresh-token rotation and server-side token revocation are outside the current implementation scope.

## Project Management API

Base URL: `/api/v1/projects`

All project endpoints require an authenticated session. Project access is restricted to the authenticated owner.

| Method | Endpoint | Description |
|---|---|---|
| GET | / | List owned projects |
| POST | / | Create a project |
| GET | /:id | Retrieve project details |
| PATCH | /:id | Update project metadata |
| DELETE | /:id | Delete project and simulation history |
| PUT | /:id/graph | Replace the infrastructure graph |

### Create Project Request

```json
{
    "name": "E-Commerce Platform",
    "description": "Production infrastructure model"
}
```

### Save Graph Request

```json
{
    "nodes": [
        {
            "id": "backend-1",
            "type": "backend",
            "data": {
                "label": "Backend API",
                "description": ""
            },
            "position": {
                "x": 100,
                "y": 100
            }
        }
    ],
    "edges": []
}
```

### Validation Rules

- Project names must contain between 1 and 100 characters.
- Project descriptions cannot exceed 500 characters.
- Projects support a maximum of 100 nodes and 500 edges.
- Node and edge identifiers must be unique.
- Edge endpoints must reference existing nodes.
- Self-loops and duplicate connections are rejected.
- Redundant dependencies require a group identifier.
- Circular dependencies are permitted for subsequent analysis.
- Graph updates replace the existing nodes and edges.

### Authorization

All project database queries are scoped to the authenticated user's identifier.

Requests for nonexistent projects or projects belonging to another user return HTTP 404.

### Error Codes

| Status | Code | Description |
|---|---|---|
| 400 | VALIDATION_ERROR | Invalid project or graph data |
| 400 | INVALID_ID | Invalid MongoDB identifier |
| 401 | UNAUTHORIZED | Authentication required |
| 404 | PROJECT_NOT_FOUND | Project missing or inaccessible |

### Limitations

Project listing is currently unpaginated. Concurrent graph updates use last-write-wins behavior. The Phase 9 design uses a transaction for project and history deletion. Concurrent scenario creation remains a limitation.

## Simulation Endpoints

### Execute Simulation

`POST /api/v1/projects/:id/simulate`

Authentication: Required

Request body:

```json
{
    "failedNodeIds": ["backend-1"]
}
```

The endpoint loads the authenticated user's saved infrastructure graph and executes the failure simulation engine.

Response data includes:

- Project ID and project name
- Directly failed component IDs
- Component statuses and failure reasons
- Blast radius and availability metrics
- Propagation transitions
- Circular dependency analysis
- Simulation warnings
- Engine execution duration in milliseconds
- `graphFingerprint` for the exact graph used by the engine

Status codes:

- 200: Simulation completed successfully
- 400: Invalid request, project ID or component ID
- 401: Authentication required
- 404: Project does not exist or belongs to another user
- 500: Unexpected server error

An empty failedNodeIds array executes a baseline simulation and restores all components to their operational model state.

### Circular Dependency Analysis

`GET /api/v1/projects/:id/cycles`

Authentication: Required

Returns detected circular dependency paths and their corresponding component labels.

### Simulation Behavior

The endpoints operate on the most recently saved project graph. Unsaved frontend changes are not included.

Simulation execution does not modify the original infrastructure graph.

## Analytics Endpoints

### GET /api/v1/projects/:id/analytics

Returns infrastructure overview, resilience score, critical component rankings, single points of failure, dependency distribution, component distribution, risk distribution, circular dependency analysis and execution duration.

### GET /api/v1/projects/:id/critical-nodes

Returns components ranked by individual failure impact.

Both endpoints require authentication and project ownership.

## Simulation History Endpoints

### POST /api/v1/projects/:id/simulations

Save the applied failure selection. First call `POST /api/v1/projects/:id/simulate` with the two actual database IDs. Copy the returned `data.failedNodeIds` and `data.graphFingerprint` into the save request. The illustrative hash below cannot substitute for the returned hash.

Request body:

```json
{
    "name": "Database Cluster Outage",
    "description": "Failure of both database instances.",
    "failedNodeIds": ["database-001", "database-002"],
    "graphFingerprint": "abcdabcdabcdabcdabcdabcdabcdabcdabcdabcdabcdabcdabcdabcdabcdabcd"
}
```

The server retrieves the saved infrastructure, validates failed component identifiers, executes the simulation and stores the resulting snapshot.

Returns HTTP 201 on success. A missing or malformed fingerprint fails validation. A valid but outdated fingerprint returns HTTP 409 (`STALE_SIMULATION`). Reload and simulate again, even after a label or position edit. A fingerprint checks graph consistency. Ownership is checked separately.

### GET /api/v1/projects/:id/simulations

Returns paginated simulation history.

Query parameters:

- page: Positive integer, default 1.
- limit: Integer between 1 and 50, default 10.

The response includes scenario summaries and pagination metadata.

### GET /api/v1/projects/:id/simulations/:simulationId

Returns the complete saved scenario, including its original graph snapshot and simulation result.

### DELETE /api/v1/projects/:id/simulations/:simulationId

Permanently deletes the specified saved scenario.

### Authentication and Errors

- 400: Invalid identifier, request payload or pagination parameters.
- 401: Authentication required.
- 404: Project or scenario not found, or resource does not belong to the authenticated user.
- 500: Unexpected server error.

Clients cannot supply their own simulation result or graph snapshot when saving a scenario.
