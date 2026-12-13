# Known limitations

[Documentation](README.md) · [Test report](testing-report.md)

## Simulation Model

Cascade is a deterministic infrastructure dependency simulator rather than a real-time infrastructure monitoring platform.

The simulation engine models mandatory, optional and redundant dependencies. It does not model network latency, component capacity, traffic volume, queue saturation, failure probability or repair duration.

## Infrastructure Scale

Projects are limited to 100 components and 500 dependencies.

Larger infrastructure models would require additional performance evaluation and architectural changes.

## Resilience Analysis

The resilience score is based on equally weighted individual component failure scenarios.

It is not a prediction of actual production availability or SLA compliance.

## Concurrent Editing

The infrastructure editor uses explicit graph saving.

Simultaneous editing by multiple users is not supported. Concurrent updates may overwrite earlier changes.

## Simulation History

Historical replay displays the stored graph and simulation result.

It does not reexecute historical scenarios using the latest simulation engine.

Per-project scenario storage quotas and automated retention policies are not implemented.

Concurrent scenario creation during project deletion is not fully coordinated.

## Authentication

Password recovery, email verification, multi-factor authentication and server-side token revocation are outside the current scope.

## User Interface

The infrastructure editor is primarily designed for desktop and laptop usage.

Mobile graph editing and advanced keyboard-based graph manipulation may have limitations.

## Deployment and Scalability

Rate limiting is process-local.

Distributed caching, background simulation workers, horizontal scaling and centralized observability are not implemented.

These limitations reflect the current project scope and are potential areas for future development.
