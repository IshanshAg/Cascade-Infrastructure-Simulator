# Cascade Deployment

## Hosting Architecture

Cascade uses a single Node.js web service to serve the compiled React frontend and Express REST APIs.

MongoDB Atlas provides persistent database storage.

The same-origin deployment simplifies authentication cookie handling and frontend-to-backend communication.

## Production Configuration

Required environment variables:

| Variable | Purpose |
|---|---|
| NODE_ENV | Production runtime configuration |
| PORT | Hosting-assigned HTTP port |
| MONGODB_URI | Production database connection |
| JWT_SECRET | Authentication signing secret |
| JWT_EXPIRES_IN | Token expiration |
| CLIENT_URL | Allowed frontend origin |
| VITE_API_URL | Frontend API base URL |

Actual secrets are managed through the hosting environment and are not stored in the repository.

## Build Command

```bash
npm run build:production
```

## Start Command

```bash
npm start
```

## Health Check

```text
/api/v1/health
```

## Deployment Verification

Verify authentication, project persistence, graph editing, simulation execution, analytics, scenario history and application routing.

## Deployment Details

- Hosting provider: Render
- Database provider: MongoDB Atlas
- Deployment branch: main
- Application URL: Insert actual URL
- Deployment status: Insert verified status

## Operational Limitations

The current deployment is intended for demonstration and evaluation purposes.

Hosting resource limits, cold starts, process-local rate limiting and database service limits may affect performance.

Production-scale infrastructure would require additional monitoring, security evaluation and scalability testing.