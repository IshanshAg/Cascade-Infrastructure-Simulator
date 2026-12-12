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

Project listing is currently unpaginated. Concurrent graph updates use last-write-wins behavior. Project and simulation history deletion are separate database operations and are not transactional.