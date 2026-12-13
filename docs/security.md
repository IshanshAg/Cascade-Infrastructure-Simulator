# Security and data integrity

[Documentation](README.md) · [Verification plan](testing-plan.md)

These controls describe the application design. The [test report](testing-report.md) records which checks have run.

## Authentication

Cascade uses JWT-based authentication with HttpOnly cookies. Passwords are hashed using bcrypt with a configurable implementation cost currently set to 12 rounds.

JWT verification restricts the accepted signing algorithm to HS256.

Production cookies use Secure, HttpOnly, SameSite=Lax and path `/`. Use HTTPS in production.

## Authorization

All project, simulation, analytics and history operations enforce project ownership.

Authenticated access to another user's resources returns HTTP 404 to reduce resource enumeration.

## Input Validation

Zod schemas validate authentication requests, project data, infrastructure graphs and simulation scenario payloads.

Graph validation rejects duplicate identifiers, missing dependency endpoints, self-dependencies and invalid redundancy configurations.

## HTTP Security

Helmet applies HTTP security headers.

Authenticated state-changing requests require the configured frontend origin.

Request payloads are limited to 1 MB.

Rate limiting protects authentication, general API and computationally expensive simulation endpoints.

## Data Integrity

Project deletion uses a MongoDB transaction to remove the project and associated simulation records.

Saved simulation results are generated on the backend.

The server compares the supplied graph fingerprint with a SHA-256 digest of the saved nodes and edges. Positions and labels participate in the digest. A mismatch returns HTTP 409. This check detects stale input and does not replace ownership checks or coordinate simultaneous writes.

## Error Handling

Unexpected server errors return generic error messages.

Authentication credentials, password hashes, database connection strings and stack traces are excluded from public API error responses.

## Secret Management

Environment variables are stored in local environment files excluded from Git.

Example environment files contain placeholders only.

## Known Security Limitations

- JWT logout clears the browser cookie but does not revoke an already issued token.
- Refresh token rotation and server-side session revocation are not implemented.
- Email verification and password recovery are not implemented.
- Rate limiting uses process-local memory.
- Distributed rate limiting is not implemented.
- The application has not undergone an independent professional penetration test.

## Deployment Requirements

- HTTPS-enabled hosting.
- Strong production JWT secret.
- Restricted MongoDB database credentials.
- Appropriate MongoDB network access configuration.
- Correct frontend origin configuration.
- Hosting-specific reverse proxy configuration where applicable.
