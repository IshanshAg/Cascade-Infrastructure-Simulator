# Test results and open checks

[Documentation](README.md) · [Reproduction steps](testing-plan.md)

## Evidence summary

The frontend passed its recorded checks. The earlier backend run had one failed assertion and two test files with no collected suite. These observations come from separate revisions and do not establish a single release-wide pass rate.

| Recorded server suite | Passed | Failed | Notes |
|---|---:|---:|---|
| Application | 3 | 0 | Express app tests |
| Authentication | 11 | 1 | Logout expected 200 and received 403 |
| Projects, simulation API, analytics and history | 31 | 0 | Includes ownership and snapshot preservation |
| Graph validation | 15 | 0 | Graph rules |
| Simulation engine | 29 | 0 | Engine unit tests |
| Analytics engine | 20 | 0 | Analytics unit tests |
| **Collected assertions** | **109** | **1** | **110 total** |

Vitest reported five passing files and three failing files. In addition to the logout failure, `security.test.js` and `performance.test.js` contained no tests in that run. Rerun the latest revision to establish current coverage. Verify that logout sends the configured Origin and that a subsequent protected request fails.

## Frontend evidence

- Three Vitest files passed all 40 tests. ESLint and the Vite production build passed.
- Chromium checks used simulated API responses. Automated axe checks reported zero violations for the selected WCAG 2.0/2.1 A and AA tags across eight pages and four dialog states. Keyboard checks included forward and reverse tabbing, Escape and focus restoration.
- Screen-reader behavior, all target viewport widths and complete live backend flows still need manual confirmation.

## Scenario matrix

The recorded browser run passed **14 of 14** checks on the [eight-component project](walkthrough.md). Each row starts with its own failure selection. The four state counts sum to eight. Impact includes degraded components.

| Scenario | Operational | Failed | Unavailable | Degraded | Impact |
|---|---:|---:|---:|---:|---:|
| Primary database | 7 | 1 | 0 | 0 | 12.5% |
| Both databases | 3 | 2 | 3 | 0 | 62.5% |
| Redis cache | 6 | 1 | 0 | 1 | 25% |
| Payment service | 4 | 1 | 3 | 0 | 50% |
| Authentication service | 5 | 1 | 2 | 0 | 37.5% |
| API gateway | 6 | 1 | 1 | 0 | 25% |
| Order service | 5 | 1 | 2 | 0 | 37.5% |
| Web application | 7 | 1 | 0 | 0 | 12.5% |
| Replica database | 7 | 1 | 0 | 0 | 12.5% |
| One database and cache | 5 | 2 | 0 | 1 | 37.5% |
| Payment and authentication | 3 | 2 | 3 | 0 | 62.5% |
| Both databases and cache | 2 | 3 | 3 | 0 | 75% |
| All components | 0 | 8 | 0 | 0 | 100% |
| Full recovery | 8 | 0 | 0 | 0 | 0% |

## Performance and deployment

No measured maximum-size benchmark output was recorded. The eight-component timings cannot establish the [100-node p95 targets](testing-plan.md).

The Render build for commit `ca40c9e` succeeded on Node.js 24.24.0 after installing client development dependencies. Vite reported a 1,036.26 kB minified JavaScript chunk (309.37 kB gzip). The size warning did not stop compilation. Startup stopped at `Invalid environment fields: MONGODB_URI` before a connection attempt. A successful production health check remains unverified.
