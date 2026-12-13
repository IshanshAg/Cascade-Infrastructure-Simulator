# Local setup and Render deployment

[Documentation](README.md) · [Security](security.md) · [Verification](testing-plan.md)

## Local development

Use Node.js 24 and npm. Use a dedicated MongoDB development database with replica-set support for transactions. Run commands from the repository root.

```powershell
npm install
npm install --prefix server
npm install --prefix client --include=dev
```

Create `server/.env` locally. Replace the two marked values before starting. Keep credentials out of version control.

```dotenv
NODE_ENV=development
PORT=5000
MONGODB_URI=<development MongoDB connection string>
JWT_SECRET=<random signing secret of at least 32 characters>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Set `VITE_API_URL=http://localhost:5000/api/v1` in `client/.env.development`. Run `npm run dev` once from the root. Open [the client](http://localhost:5173) and check [API health](http://localhost:5000/api/v1/health). The development API root returns JSON.

## Render web service

Deploy the [main branch](https://github.com/IshanshAg/Cascade-Infrastructure-Simulator) from the repository root. Express serves the Vite build and the API under one origin. Keep the service root directory blank.

**Build command**

```bash
npm install --prefix server && npm install --prefix client --include=dev && npm run build --prefix client
```

**Start command**

```bash
npm start --prefix server
```

| Setting | Production value |
|---|---|
| NODE_ENV | `production` |
| PORT | Use the port assigned by the host. |
| CLIENT_URL | Exact public HTTPS origin without a trailing slash or path. |
| VITE_API_URL | `/api/v1` at build time. Rebuild after changing it. |
| MONGODB_URI | Complete Atlas URI beginning with `mongodb+srv://` or `mongodb://`. Enter only the value, without quotes or leading spaces. |
| JWT_SECRET | Private random signing secret of at least 32 characters. |
| JWT_EXPIRES_IN | Exactly `7d` or omit to use the default. |

Only public configuration belongs in Vite variables. Confirm the assumed single trusted proxy hop before relying on IP-based limits. Check [Render outbound ranges](https://render.com/docs/outbound-ip-addresses) against the [Atlas access list](https://www.mongodb.com/docs/atlas/troubleshoot-connection/).

## Diagnose startup in order

| Log signal | Next check |
|---|---|
| `vite: not found` | Install client development dependencies during the build. |
| `Invalid environment fields: MONGODB_URI` | Check the variable name and URI prefix on the web service. Validation stops before any database connection. |
| Database authentication or selection error | Check database credentials, network access, DNS and TLS. |
| Server listening | Verify the health route, browser session and the [walkthrough](walkthrough.md). |

## Release check

Verify `/api/v1/health` returns JSON, refresh a nested project route and confirm an unknown API route returns a JSON 404. Check that missing asset requests do not return the React shell. Run sign-in, save, replay and logout over HTTPS. Record the public URL only after these checks pass. See [last observed deployment](testing-report.md).
