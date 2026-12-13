# Code0 development experience

[Documentation](README.md) · [Test evidence](testing-report.md)

The five records below distinguish review suggestions from engineering decisions. Activities 01 and 03 include recorded prompts. The other records contain responses without the exact original prompts. Example code in the review records is advisory.

[Activity 01](code0/activity-01-Architecture-Review.md) · [Activity 02](code0/activity-02-authentication-review.md) · [Activity 03](code0/activity-03-graph-editor-review.md) · [Activity 04](code0/activity-04-simulation-engine-review.md) · [Activity 05](code0/activity-05-final-review.md)

## Activity 01 — Architecture Review

### Objective

Review the proposed MERN architecture for Cascade before implementation, with particular attention to database modelling, dependency propagation, maintainability and edge cases.

### Prompt Used

I am developing a MERN stack application called Cascade, an infrastructure dependency modelling and failure simulation platform.

The application will use React Flow for infrastructure visualization, Express and Node.js for REST APIs, and MongoDB for storing projects and simulation history.

I plan to keep the graph simulation engine separate from the controllers and database layer so that the algorithms can be tested independently.

Infrastructure components will be represented as directed graph nodes with mandatory, optional and redundant dependencies.

Review this proposed architecture and identify potential design problems, edge cases, database modelling issues and maintainability concerns.

Do not generate the complete application or implementation. Focus on reviewing the architectural decisions and suggesting practical improvements suitable for a small project with a 72-hour development deadline.

### Suggestions Received

Code0 recommended:

- Keeping the simulation engine independent of the API and database layers.
- Embedding infrastructure nodes and edges in MongoDB project documents.
- Embedding simulation history within projects.
- Using explicit graph saving instead of saving on every canvas interaction.
- Validating graph integrity before persistence.
- Using queue-based failure propagation.
- Testing circular dependencies and mixed dependency types.
- Prioritizing core simulation functionality within the development deadline.

### Technical Review Findings

A review of the suggested algorithm identified several issues:

- Mandatory dependencies were described using an all-failure condition instead of an any-failure condition.
- Optional dependency failures were incorrectly treated as complete failures.
- Redundant dependencies lacked group identifiers.
- The propagation loop did not follow the intended reverse dependency direction.
- The proposed blast radius calculation did not handle empty graphs.

These findings were identified through static inspection and AI-assisted technical review. Automated verification is planned during implementation.

### Design Decisions

The proposed architecture retains the separation of the simulation engine, explicit graph saving and graph validation.

The dependency rules will be corrected before implementation. Simulation history will use a separate MongoDB collection to avoid unbounded project document growth.

The engine will remain within the backend as an independent JavaScript module rather than introducing a separate package.

### Outcome

The architecture review helped identify potential implementation problems before development began and informed the initial system design.

### Independent Verification

Subsequent evidence includes 29 passing engine tests and 14 example scenarios. The [walkthrough](walkthrough.md) demonstrates reverse propagation and redundancy.

## Activity 02 — Authentication

**Scope.** The extension explicitly reported that it could not inspect the repository at that stage. Its [authentication checklist](code0/activity-02-authentication-review.md) is general guidance.

**Evaluation.** Keep password hashing, cookie protections, owner checks and input validation in scope. Defer password recovery and rotating refresh tokens. These require account lifecycle and revocation decisions.

**Evidence.** The later authentication run passed 11 of 12 tests. Logout returned 403. Verify allowed-origin logout and cookie clearance independently from the negative origin test.

## Activity 03 — Graph editor

**Scope.** Review [React Flow state, serialization and validation](code0/activity-03-graph-editor-review.md).

**Evaluation.** Existing checks covered duplicate edges, self-loops and missing endpoints. Reject the inverted existence condition because it could block valid links. Defer undo history and TypeScript migration.

**Evidence.** The phase record reports 42 backend and 14 frontend passes at that point. Those results predate the later authentication regression. Save failure recovery still needs a browser check.

## Activity 04 — Failure propagation

**Scope.** Evaluate the [engine suggestions](code0/activity-04-simulation-engine-review.md) against actual dependency semantics.

**Evaluation.** Keep reverse traversal and group-based redundancy. Reject threshold-based early termination because the UI needs every affected component. Count degraded components in both impact and availability. With a failed cache, 25% impact and 87.5% availability demonstrate why subtracting one metric from 100 gives the wrong answer.

**Evidence.** Both database failure cases matched the expected 12.5% and 62.5% impacts. The eight-component run cannot establish maximum-graph performance. See the [test report](testing-report.md).


## Activity 05 — Final Security and Production Readiness Review

### Objective

Assess Cascade’s authentication, graph correctness, simulation history, performance and deployment readiness before release.

### AI Assistance

**Tool** — Code0 VS Code extension

The supplied [Code0 response](code0/activity-05-final-review.md) contains 27 numbered observations and a deployment checklist. The original prompt was unavailable. The severity labels below are Code0’s ratings. Decisions reflect an independent assessment of Cascade’s current scope. Planned checks and accepted recommendations remain open unless evidence is listed.

### Recommendations and Independent Evaluation

| Recommendation | Severity | Decision | Reason | Verification |
|---|---|---|---|---|
| 1. Add CSRF tokens | Critical | Review coverage first | The quoted middleware rejects mismatched origins and missing origins with the named auth cookie. The claimed bypass was not demonstrated. | Earlier logout request without Origin returned 403. Check cookie name, route coverage and allowed, absent, foreign and null origins on all mutations. |
| 2. Validate history snapshots | Critical | Accept validation goal | Schema checks could prevent corrupt replay data. Mixed fields alone do not establish injection. Preserve older snapshot formats. | Earlier snapshot preservation test passed. Test malformed writes and older records separately. |
| 3. Rotate signing keys | High | Plan rotation, defer multiple keys | Decide whether sessions must survive rotation before adding key IDs. | Rehearse replacement and retired-key rejection in staging. |
| 4. Require Strict cookies | High | Retain Lax provisionally | The review identified no state-changing GET. Strict would affect visits from external links. | Audit safe methods and test real browser navigation before release. |
| 5. Improve password screening | High | Evaluate common-password rejection | A character-class regex does not identify common passwords. | Test weak examples, passphrases and UTF-8 length boundaries. |
| 6. Require one target per redundancy group | High | Reject | Order Service needs distinct primary and replica targets. Group alternatives by dependent and group ID. | Earlier single database failure gave 12.5% impact and dual failure gave 62.5%. |
| 7. Optimize critical rankings | High | Measure first | The quoted loop runs 100 simulations for 100 nodes. The headline says 10,000 incorrectly. | Benchmark the full analytics request and check rate limits. |
| 8. Add rotating refresh tokens | Medium | Defer | Adds persistence, revocation and reuse handling. Review session lifetime separately. | Test expiry, logout and subsequent access. |
| 9. Move origin checks before limiting | Medium | Retain order pending evidence | Consuming quota on rejected requests does not demonstrate a bypass. | Check 403 and 429 behavior under controlled test traffic. |
| 10. Configure CSP | Medium | Verify deployed headers | The Helmet call alone does not show which policy reaches the frontend HTML. | Inspect actual document headers and test charts and React Flow. |
| 11. Add a project-only index | Medium | Defer | The cited compound index already starts with projectId. | Compare query plans with representative test records. |
| 12. Reject missing redundancy IDs | Medium | Accept targeted tests | Missing IDs could merge unrelated alternatives. Confirm the existing validator before duplicating checks. | Test null, empty and whitespace IDs and reuse across dependents. |
| 13. Remove baseline simulation | Medium | Retain | The store uses the complete server result, including its fingerprint. A client hash alone cannot replace it. | Inspected client/src/store/simulation.store.js. |
| 14. Add an unload warning | Medium | Already present | Studio registers and removes a dirty-state listener. | Inspected client/src/pages/Studio.jsx. Check reload and internal navigation separately. |
| 15. Deduplicate rotated cycles | Medium | Reproduce first | A path slice alone does not prove duplicate traversal. | Test a triangle, rotated input order and overlapping directed cycles. |
| 16. Clarify availability | Medium | Accept clarification | Degraded components remain available to dependents. Keep degraded counts visible. | Earlier cache failure showed one degraded component. Check displayed percentages. |
| 17. Lower graph request limit | Medium | Retain existing limit pending measurement | The review itself cites a 1 MB global limit. | Test a maximum valid graph and oversized JSON. |
| 18. Cache or replace ranking traversal | Medium | Merge with 7 | A topological pass assumes an acyclic graph. Cascade supports cycles and grouped dependencies. | Require equivalent rankings and cache invalidation tests before adoption. |
| 19. Hide server errors | Low | Verify current behavior | The quoted branch already masks 500 responses. | Check production-mode responses and logs with a controlled error. |
| 20. Add request IDs | Low | Defer | Useful for tracing across services. No current tracing requirement was documented. | If adopted, match response IDs to logs. |
| 21. Disable recovery while busy | Low | Already present | FailurePanel disables recovery when running or pending. The store guards concurrent execution. | Inspected FailurePanel.jsx and simulation.store.js. |
| 22. Review recovery precedence | Low | Retain | Degraded ranks below unavailable as intended. | Confirmed values 1 and 2 in simulation.utils.js. |
| 23. Add health endpoint | Low | Verify existing route first | Code0 acknowledged it had not inspected the imported route. | Check healthy and disconnected database responses in isolation. |
| 24. Bound canvas coordinates | Low | Defer arbitrary limits | Fixed bounds may reject valid layouts. | Test extreme positions and Fit view before selecting bounds. |
| 25. Automate dependency audits | Low | Accept follow-up | Review both dependency trees and CI configuration before adding duplicate jobs. | Record client and server audit results separately. |
| 26. Add canvas error boundary | Low | Defer local isolation | client/src/main.jsx already wraps the app in ErrorBoundary. A local fallback could preserve navigation. | Confirmed root wrapper. Test a controlled canvas render failure. |
| 27. Expand regression coverage | Low | Accept targeted gaps | Prioritize mixed dependencies, concurrent requests, fingerprint stability and maximum graph size. | Check existing assertions before adding cases. Test concurrency at the API layer. |

**Deployment checklist.** Confirm production mode, signing secret configuration, database TLS, exact frontend origin, secure cookies, CSP, readiness, graceful shutdown and deployed indexes. Review log collection and rate limits against actual traffic. Measure connection demand before setting a pool size of 20. Check existing Project and Simulation indexes before adding startup initialization. These are deployment checks, not verified production settings.

### Changes Implemented

This activity added review documentation only. No application source edits are attributed to Code0. The existing Studio warning, simulation guards, baseline result handling and root error boundary predate this review.

### Independent Verification

| Evidence | Result | Scope |
|---|---|---|
| Frontend rerun | 40 of 40 tests passed in three files. Lint and production build passed with a bundle-size warning. | Reviewed frontend copy only. |
| Earlier server run | 109 passed and one failed. All 31 project API tests passed. Logout returned 403 instead of 200. Two empty suites failed collection. | Historical evidence. A clean current server run is outstanding. |
| Earlier scenario report | 14 of 14 passed on the eight-component graph. Recovery restored all eight components. | Functional scenarios only. |
| Performance benchmark | No measured p95 supplied. | Target below 100 ms for 1,000 in-memory runs with 100 nodes and 500 edges. Measure analytics separately. |

Before release, rerun the server suite against an isolated test database. Include a valid Origin on authenticated logout and retain negative origin tests. Verify session clearance. Run both dependency audits and the benchmark. On staging, register, sign in, create and save a graph, run a simulation, save a scenario, edit the graph, replay the original snapshot and delete the test project. Record results before marking these checks complete.

### Outcome

The review confirmed existing frontend safeguards and identified follow-up work in snapshot validation, API testing and deployment verification. The available evidence does not establish production readiness. Code0’s reported 87 passing tests and estimated analytics latency were excluded from the measured results.

### Developer Reflection

The most useful suggestions were the malformed snapshot test and the request to measure full analytics performance. The database outage scenarios showed why enforcing one target per redundancy group would break a working feature. Checking the frontend also prevented duplicate unload and recovery logic. I would prioritize repeatable tests and deployment evidence before introducing caching, additional indexes or a new session lifecycle.


## Final Development Reflection

Code0 was used as a development assistance and code review tool throughout the Cascade project.

Its primary role was to support architectural evaluation, identify potential implementation issues, suggest improvements and highlight missing validation and testing scenarios.

Recommendations were evaluated against the application requirements, existing architecture and implementation constraints before being adopted.

The development process emphasized understanding the underlying implementation rather than accepting generated suggestions without verification.

Automated testing, manual API verification, infrastructure simulation scenarios and application-level testing were used to evaluate the implemented changes.

The experience demonstrated the usefulness of AI-assisted development when combined with independent technical reasoning, structured testing and clear documentation.

The individual activity records provide the specific recommendations, decisions and verification outcomes associated with this process.
