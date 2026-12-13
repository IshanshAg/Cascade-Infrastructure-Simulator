# Activity 01 — Architecture review

[Review journal](../code0-experience.md) · Original planning record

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

Verification was planned at this stage. See the [later scenario results](../testing-report.md).
