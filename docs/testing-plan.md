# Test plan

[Documentation](README.md) · [Requirements](requirements.md) · [Recorded results](testing-report.md)

## Prepare the environment

Use two disposable accounts and the [eight-component graph](walkthrough.md). Confirm the server test harness uses an isolated MongoDB memory replica set before running cleanup or deletion tests. Never point those tests at a production Atlas database.

Run these commands from the repository root after [installing dependencies](deployment.md).

```powershell
npm test --prefix server
npm test --prefix client
npm run lint --prefix client
npm run build --prefix client
npm audit --prefix server --audit-level=high
npm audit --prefix client --audit-level=high
```

Record the commit, runtime, suite totals, collection failures and build warnings. A test file without a suite requires investigation even if every collected assertion passes.

## Acceptance matrix

| ID | Procedure | Expected result |
|---|---|---|
| F1 | Register and sign in. Refresh, then log out with an allowed Origin and request the current user. | Session survives refresh. Logout succeeds and the next protected request returns 401. |
| F2 | As user B, try user A's project, simulation, analytics and scenario endpoints. Repeat without a session. | Other-owner resources return 404. Unauthenticated requests with valid request context return 401. |
| F3 | Save, reload and move a node. Delete it and inspect its edges. Try duplicate links and invalid endpoints. | Saved positions persist. No orphan edges remain. Invalid updates fail. |
| F4 | Run each case in the [scenario matrix](testing-report.md). Add a two-node mandatory cycle. | Counts match the fixture. The cycle is reported and propagation terminates. |
| F5 | Recover one database, then both. Compare the stored nodes and edges before and after. | Impact falls to 12.5%, then zero. Saved graph remains unchanged. |
| F6 | Compare the analytics score with 100 minus the mean of all single-failure blast radii. | Values agree within displayed rounding. An empty graph has no score. |
| F7 | Save a scenario, edit the graph, then replay and compare. Submit the previous fingerprint after the edit. | Replay preserves the old graph. The stale save returns 409. |
| Q1 | Use separate fixtures with 100 and 101 nodes, then 500 and 501 unique valid edges. | Values at the limits pass. Excess counts fail validation. |
| Q2 | Benchmark individual simulation and complete critical-node analysis separately. | Compare p95 with the two targets below. |
| Q3 | Tab through authentication and dashboard. Test create, edit, delete and save dialogs in both directions. | Initial focus stays inside, Escape closes, focus returns to a useful control. |
| Q4 | Try authenticated mutations with valid, missing and foreign origins. Test an invalid payload, then controlled rate-limit exhaustion. | Valid requests reach the handler. Expect 403, 400 and 429 for the respective failures. |

For Supertest authenticated mutations, set the allowed Origin explicitly. Supply a valid Origin when testing unrelated errors so origin rejection cannot mask the expected result.

## Performance procedure

Run `npm run benchmark --prefix server` for the simulation benchmark. Confirm the script builds 100 nodes and 500 mandatory edges, warms up 50 times and times 1,000 runs failing N99. Sort durations and use the 950th sample for p95. Record operating system, CPU, Node version, mean, p95 and maximum. Target p95 below 100 ms.

Measure the complete critical-node ranking over the same fixture separately, including all 100 single-node runs per ranking. Target p95 below 1,000 ms. Report sample count and warm-up policy. Neither engine measurement includes HTTP or database latency.

## Browser and release checks

Check 390, 768, 1024, 1366 and 1920 px widths, 200% zoom, reduced motion and a screen reader. Verify focus, text status, keyboard graph editing and error announcements. Run the [release check](deployment.md) against a live service before recording a deployment pass.
