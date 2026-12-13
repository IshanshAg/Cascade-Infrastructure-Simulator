import {
    describe,
    it,
    expect,
    beforeAll,
    afterAll,
    beforeEach
} from "vitest";

import request from "supertest";

import mongoose from "mongoose";

import {
    MongoMemoryReplSet
} from "mongodb-memory-server";

import app from "../src/app.js";

import User from "../src/models/User.js";

import Project from "../src/models/Project.js";

import Simulation from "../src/models/Simulation.js";


// ============================================
// GLOBAL TEST VARIABLES
// ============================================

let mongoServer;
let agent;

const CLIENT_ORIGIN =
    process.env.CLIENT_URL || "http://localhost:5173";


// ============================================
// TEST DATA
// ============================================

const projectData = {
    name: "Test Infrastructure",
    description: "Project integration test"
};


const testGraph = {

    nodes: [
        {
            id: "db-1",
            type: "database",

            data: {
                label: "Database",
                description: ""
            },

            position: {
                x: 100,
                y: 100
            }
        }
    ],

    edges: []
};


// ============================================
// HELPER — CREATE PROJECT
// ============================================

const createProject = async () => {

    const response = await agent
        .post("/api/v1/projects")
        .send(projectData);

    expect(response.status).toBe(201);

    return response.body.data.project;
};


// ============================================
// HELPER — REGISTER ANOTHER USER
// ============================================

const registerOtherUser = async () => {

    const otherAgent = request
        .agent(app)
        .set("Origin", CLIENT_ORIGIN);

    const registration = await otherAgent
        .post("/api/v1/auth/register")
        .send({
            name: "Other User",
            email: "other@example.com",
            password: "OtherPassword123"
        });

    expect(registration.status).toBe(201);

    return otherAgent;
};


// ============================================
// DATABASE SETUP
// ============================================

beforeAll(async () => {

    process.env.JWT_SECRET =
        "cascade-project-testing-secret-not-production";

    mongoServer = await MongoMemoryReplSet.create({

        replSet: {
            count: 1,
            storageEngine: "wiredTiger"
        }

    });

    await mongoose.connect(mongoServer.getUri());

    await User.init();

}, 120000);


// ============================================
// RESET TEST DATABASE BEFORE EACH TEST
// ============================================

beforeEach(async () => {

    await Simulation.deleteMany({});

    await Project.deleteMany({});

    await User.deleteMany({});

    agent = request
        .agent(app)
        .set("Origin", CLIENT_ORIGIN);

    const response = await agent
        .post("/api/v1/auth/register")
        .send({
            name: "Project Test User",
            email: "project-test@example.com",
            password: "TestPassword123"
        });

    expect(response.status).toBe(201);
});


// ============================================
// DATABASE CLEANUP
// ============================================

afterAll(async () => {

    await mongoose.disconnect();

    if (mongoServer) {
        await mongoServer.stop();
    }
});


// ============================================
// PHASE 4 — PROJECT API TESTS
// ============================================

describe("Project API", () => {

    // Test 1 — Authentication Protection

    it("rejects unauthenticated requests", async () => {

        const response = await request(app)
            .get("/api/v1/projects");

        expect(response.status).toBe(401);
    });


    // Test 2 — Create Project

    it("creates a project", async () => {

        const project = await createProject();

        expect(project.name)
            .toBe(projectData.name);

        expect(project.nodes)
            .toEqual([]);

        expect(project.edges)
            .toEqual([]);
    });


    // Test 3 — Empty Project Name

    it("rejects an empty project name", async () => {

        const response = await agent
            .post("/api/v1/projects")
            .send({
                name: ""
            });

        expect(response.status).toBe(400);
    });


    // Test 4 — List Projects

    it("lists the user's projects", async () => {

        await createProject();

        const response = await agent
            .get("/api/v1/projects");

        expect(response.status).toBe(200);

        expect(response.body.data.projects)
            .toHaveLength(1);

        expect(response.body.data.projects[0].nodeCount)
            .toBe(0);
    });


    // Test 5 — Retrieve Project

    it("retrieves a project by ID", async () => {

        const project = await createProject();

        const response = await agent
            .get(`/api/v1/projects/${project._id}`);

        expect(response.status).toBe(200);

        expect(response.body.data.project.name)
            .toBe(projectData.name);
    });


    // Test 6 — Update Project

    it("updates project details", async () => {

        const project = await createProject();

        const response = await agent
            .patch(`/api/v1/projects/${project._id}`)
            .send({
                name: "Updated Infrastructure"
            });

        expect(response.status).toBe(200);

        expect(response.body.data.project.name)
            .toBe("Updated Infrastructure");
    });


    // Test 7 — Invalid MongoDB ID

    it("rejects invalid MongoDB IDs", async () => {

        const response = await agent
            .get("/api/v1/projects/invalid-id");

        expect(response.status).toBe(400);
    });


    // Test 8 — Missing Project

    it("returns 404 for a missing project", async () => {

        const id = new mongoose.Types.ObjectId();

        const response = await agent
            .get(`/api/v1/projects/${id}`);

        expect(response.status).toBe(404);
    });


    // Test 9 — Project Ownership Protection

    it("prevents access to another user's project", async () => {

        const project = await createProject();

        const otherAgent = await registerOtherUser();

        const url = `/api/v1/projects/${project._id}`;

        const list = await otherAgent
            .get("/api/v1/projects");

        expect(list.body.data.projects)
            .toHaveLength(0);

        const read = await otherAgent
            .get(url);

        expect(read.status).toBe(404);

        const update = await otherAgent
            .patch(url)
            .send({
                name: "Unauthorized Update"
            });

        expect(update.status).toBe(404);

        const save = await otherAgent
            .put(`${url}/graph`)
            .send({
                nodes: [],
                edges: []
            });

        expect(save.status).toBe(404);

        const remove = await otherAgent
            .delete(url);

        expect(remove.status).toBe(404);
    });


    // Test 10 — Save Valid Infrastructure Graph

    it("saves a valid infrastructure graph", async () => {

        const project = await createProject();

        const response = await agent
            .put(`/api/v1/projects/${project._id}/graph`)
            .send(testGraph);

        expect(response.status).toBe(200);

        expect(response.body.data.project.nodes)
            .toHaveLength(1);

        const stored = await Project.findById(
            project._id
        );

        expect(stored.nodes[0].id)
            .toBe("db-1");
    });


    // Test 11 — Reject Invalid Infrastructure Graph

    it("rejects an invalid graph", async () => {

        const project = await createProject();

        const response = await agent
            .put(`/api/v1/projects/${project._id}/graph`)
            .send({

                nodes: [],

                edges: [
                    {
                        id: "edge-1",
                        source: "missing-A",
                        target: "missing-B",

                        data: {
                            dependencyType: "mandatory"
                        }
                    }
                ]
            });

        expect(response.status).toBe(400);
    });


    // Test 12 — Delete Project and Simulation History

    it("deletes a project and its simulation history", async () => {

        const project = await createProject();

        await Simulation.create({

            projectId: project._id,

            name: "Test Scenario",

            graphSnapshot: {
                nodes: [],
                edges: []
            },

            failedNodeIds: ["test-node"],

            result: {
                blastRadius: 100
            }
        });

        const response = await agent
            .delete(`/api/v1/projects/${project._id}`);

        expect(response.status).toBe(200);

        expect(
            await Project.findById(project._id)
        ).toBeNull();

        expect(
            await Simulation.countDocuments({
                projectId: project._id
            })
        ).toBe(0);
    });

});


// ============================================
// PHASE 6 — SIMULATION API TESTS
// ============================================

describe("Simulation API", () => {

    let url;


    // ============================================
    // INITIALIZE PROJECT BEFORE EACH TEST
    // ============================================

    beforeEach(async () => {

        const project = await createProject();

        url = `/api/v1/projects/${project._id}`;

        await agent
            .put(`${url}/graph`)
            .send(testGraph)
            .expect(200);
    });


    // Test 13 — Baseline Simulation

    it("runs a baseline simulation", async () => {

        const response = await agent
            .post(`${url}/simulate`)
            .send({
                failedNodeIds: []
            })
            .expect(200);

        expect(response.body.success)
            .toBe(true);

        expect(response.body.data.metrics)
            .toMatchObject({
                totalComponents: 1,
                operational: 1,
                blastRadius: 0
            });
    });


    // Test 14 — Invalid Component ID

    it("rejects unknown component IDs", async () => {

        const response = await agent
            .post(`${url}/simulate`)
            .send({
                failedNodeIds: ["missing-node"]
            })
            .expect(400);

        expect(response.body.error.code)
            .toBe("INVALID_FAILED_NODES");
    });


    // Test 15 — Invalid Simulation Payload

    it("rejects invalid simulation payloads", async () => {

        const response = await agent
            .post(`${url}/simulate`)
            .send({
                failedNodeIds: "invalid"
            })
            .expect(400);

        expect(response.body.error.code)
            .toBe("VALIDATION_ERROR");
    });


    // Test 16 — Malformed Project ID

    it("rejects malformed project IDs", async () => {

        await agent
            .post("/api/v1/projects/invalid/simulate")
            .send({
                failedNodeIds: []
            })
            .expect(400);
    });


    // Test 17 — Cycle Analysis

    it("returns cycle analysis for an acyclic graph", async () => {

        const response = await agent
            .get(`${url}/cycles`)
            .expect(200);

        expect(response.body.data)
            .toMatchObject({
                hasCycles: false,
                cycles: [],
                cyclePaths: []
            });
    });


    // Test 18 — Unauthenticated Simulation

    it("rejects unauthenticated simulations", async () => {

        await request(app)
            .post(`${url}/simulate`)
            .set("Origin", CLIENT_ORIGIN)
            .send({
                failedNodeIds: []
            })
            .expect(401);
    });


    // Test 19 — Unauthenticated Cycle Analysis

    it("rejects unauthenticated cycle analysis", async () => {

        await request(app)
            .get(`${url}/cycles`)
            .expect(401);
    });


    // Test 20 — Simulation Ownership Protection

    it("prevents another user from running simulations", async () => {

        const otherAgent = await registerOtherUser();

        await otherAgent
            .post(`${url}/simulate`)
            .send({
                failedNodeIds: []
            })
            .expect(404);
    });


    // Test 21 — Cycle Analysis Ownership Protection

    it("prevents another user from reading cycles", async () => {

        const otherAgent = await registerOtherUser();

        await otherAgent
            .get(`${url}/cycles`)
            .expect(404);
    });

});


// ============================================
// PHASE 8 AND 9 — ANALYTICS AND HISTORY TESTS
// ============================================

describe("Analytics and simulation history", () => {

    let projectId;


    // ============================================
    // HELPER — EXECUTE SIMULATION AND GET FINGERPRINT
    // ============================================

    async function simulate(failedNodeIds = []) {

        const response = await agent
            .post(
                `/api/v1/projects/${projectId}/simulate`
            )
            .send({
                failedNodeIds
            })
            .expect(200);

        const result = response.body.data;

        // Verify SHA-256 graph fingerprint

        expect(result.graphFingerprint)
            .toMatch(/^[a-f0-9]{64}$/);

        // Verify applied component failures

        expect(result.failedNodeIds)
            .toEqual(failedNodeIds);

        return result;
    }


    // ============================================
    // INITIALIZE PROJECT BEFORE EACH TEST
    // ============================================

    beforeEach(async () => {

        const project = await createProject();

        projectId = project._id;

        await agent
            .put(`/api/v1/projects/${projectId}/graph`)
            .send(testGraph)
            .expect(200);
    });


    // ============================================
    // HELPER — SAVE BASELINE SCENARIO
    // ============================================

    async function saveBaseline(name) {

        const result = await simulate();

        const response = await agent
            .post(
                `/api/v1/projects/${projectId}/simulations`
            )
            .send({

                name,

                graphFingerprint:
                    result.graphFingerprint,

                failedNodeIds: []

            })
            .expect(201);

        expect(response.body.data._id)
            .toBeTruthy();

        return response.body.data;
    }


    // Test 22 — Project Analytics

    it("returns project analytics", async () => {

        const response = await agent.get(
            `/api/v1/projects/${projectId}/analytics`
        );

        expect(response.status).toBe(200);

        expect(response.body.data)
            .toHaveProperty("resilience");

        expect(response.body.data)
            .toHaveProperty("criticalNodes");
    });


    // Test 23 — Critical Component Rankings

    it("returns critical component rankings", async () => {

        const response = await agent.get(
            `/api/v1/projects/${projectId}/critical-nodes`
        );

        expect(response.status).toBe(200);

        expect(
            Array.isArray(response.body.data)
        ).toBe(true);
    });


    // Test 24 — Save Baseline Scenario

    it("saves a baseline scenario", async () => {

        const result = await simulate();

        const response = await agent
            .post(
                `/api/v1/projects/${projectId}/simulations`
            )
            .send({

                name: "Baseline",

                graphFingerprint:
                    result.graphFingerprint,

                failedNodeIds: []
            });

        expect(response.status).toBe(201);

        expect(response.body.data.graphSnapshot)
            .toBeDefined();

        expect(
            response.body.data.result.metrics.blastRadius
        ).toBe(0);
    });


    // Test 25 — Unknown Failed Component IDs

    it("rejects unknown failed component IDs", async () => {

        const result = await simulate();

        const response = await agent
            .post(
                `/api/v1/projects/${projectId}/simulations`
            )
            .send({

                name: "Invalid scenario",

                graphFingerprint:
                    result.graphFingerprint,

                failedNodeIds: ["missing-node"]
            });

        expect(response.status).toBe(400);
    });


    // Test 26 — Fabricated Client Results

    it("rejects fabricated client results", async () => {

        const result = await simulate();

        const response = await agent
            .post(
                `/api/v1/projects/${projectId}/simulations`
            )
            .send({

                name: "Invalid scenario",

                graphFingerprint:
                    result.graphFingerprint,

                failedNodeIds: [],

                result: {
                    blastRadius: 0
                }
            });

        expect(response.status).toBe(400);
    });


    // Test 27 — Paginated Simulation History

    it("returns paginated history", async () => {

        const response = await agent.get(
            `/api/v1/projects/${projectId}/simulations?page=1&limit=5`
        );

        expect(response.status).toBe(200);

        expect(response.body.data.pagination.limit)
            .toBe(5);

        expect(
            Array.isArray(
                response.body.data.simulations
            )
        ).toBe(true);
    });


    // Test 28 — Retrieve and Delete Saved Scenario

    it("retrieves and deletes a saved scenario", async () => {

        const result = await simulate();

        const created = await agent
            .post(
                `/api/v1/projects/${projectId}/simulations`
            )
            .send({

                name: "History test",

                graphFingerprint:
                    result.graphFingerprint,

                failedNodeIds: []
            });

        expect(created.status).toBe(201);

        const simulationId = created.body.data._id;

        const url =
            `/api/v1/projects/${projectId}` +
            `/simulations/${simulationId}`;

        const retrieved = await agent
            .get(url);

        expect(retrieved.status).toBe(200);

        expect(retrieved.body.data.graphSnapshot)
            .toBeDefined();

        const deleted = await agent
            .delete(url);

        expect(deleted.status).toBe(200);

        const missing = await agent
            .get(url);

        expect(missing.status).toBe(404);
    });


    // ============================================
    // TEST 29 — HISTORICAL SNAPSHOT PRESERVATION
    // ============================================

    it("preserves the original snapshot after a project graph edit", async () => {

        const url = `/api/v1/projects/${projectId}`;


        // Save the original simulation scenario

        const saved = await saveBaseline(
            "Snapshot test"
        );

        expect(saved.graphSnapshot)
            .toMatchObject(testGraph);


        // Create a modified infrastructure graph

        const updatedGraph = {

            nodes: [

                ...testGraph.nodes,

                {
                    id: "backend-1",

                    type: "backend",

                    data: {
                        label: "Temporary Backend",
                        description: ""
                    },

                    position: {
                        x: 300,
                        y: 200
                    }
                }
            ],

            edges: []
        };


        // Save updated infrastructure

        await agent
            .put(`${url}/graph`)
            .send(updatedGraph)
            .expect(200);


        // Verify current project contains two nodes

        const current = await agent
            .get(url)
            .expect(200);

        expect(
            current.body.data.project.nodes
                .map(node => node.id)
                .sort()
        ).toEqual([
            "backend-1",
            "db-1"
        ]);


        // Retrieve original historical simulation

        const replay = await agent
            .get(`${url}/simulations/${saved._id}`)
            .expect(200);


        // Verify original graph snapshot is preserved

        expect(
            replay.body.data.graphSnapshot
        ).toEqual(saved.graphSnapshot);


        // Verify original simulation metrics are preserved

        expect(
            replay.body.data.result.metrics
        ).toEqual(saved.result.metrics);

    });


    // ============================================
    // HELPER — VERIFY ALL SIX PROTECTED ENDPOINTS
    // ============================================

    async function checkRestrictedEndpoints(
        client,
        status
    ) {

        const url = `/api/v1/projects/${projectId}`;

        const history = `${url}/simulations`;

        const saved = await saveBaseline(
            "Owner scenario"
        );

        const detail = `${history}/${saved._id}`;

        const result = await simulate();


        // Endpoint 1 — Project Analytics

        await client
            .get(`${url}/analytics`)
            .expect(status);


        // Endpoint 2 — Critical Component Rankings

        await client
            .get(`${url}/critical-nodes`)
            .expect(status);


        // Endpoint 3 — Save Simulation Scenario

        await client
            .post(history)
            .send({

                name: "Unauthorized scenario",

                graphFingerprint:
                    result.graphFingerprint,

                failedNodeIds: []
            })
            .expect(status);


        // Endpoint 4 — Simulation History

        await client
            .get(history)
            .expect(status);


        // Endpoint 5 — Retrieve Saved Scenario

        await client
            .get(detail)
            .expect(status);


        // Endpoint 6 — Delete Saved Scenario

        await client
            .delete(detail)
            .expect(status);


        // Verify owner's original scenario still exists

        await agent
            .get(detail)
            .expect(200);


        // Verify unauthorized writes did not alter history

        expect(
            await Simulation.countDocuments({
                projectId
            })
        ).toBe(1);
    }


    // ============================================
    // TEST 30 — AUTHENTICATION PROTECTION
    // ============================================

    it("requires authentication on all six analytics and history endpoints", async () => {

        const unauthenticatedAgent = request
            .agent(app)
            .set("Origin", CLIENT_ORIGIN);

        await checkRestrictedEndpoints(
            unauthenticatedAgent,
            401
        );

    });


    // ============================================
    // TEST 31 — OWNERSHIP PROTECTION
    // ============================================

    it("hides all six analytics and history endpoints from other users", async () => {

        const otherAgent = await registerOtherUser();

        await checkRestrictedEndpoints(
            otherAgent,
            404
        );

    });


    // ============================================
    // PHASE 9 — GRAPH FINGERPRINT VALIDATION
    // ============================================


    // Test 32 — Missing Graph Fingerprint

    it("rejects a missing graph fingerprint", async () => {

        await agent
            .post(
                `/api/v1/projects/${projectId}/simulations`
            )
            .send({

                name: "Missing fingerprint",

                failedNodeIds: []

            })
            .expect(400);

    });


    // Test 33 — Malformed Graph Fingerprints

    it("rejects malformed fingerprints", async () => {

        const invalidFingerprints = [

            // Incorrect length
            "a".repeat(63),

            // Uppercase hexadecimal characters
            "A".repeat(64),

            // Invalid hexadecimal characters
            "g".repeat(64)

        ];

        for (const invalid of invalidFingerprints) {

            await agent
                .post(
                    `/api/v1/projects/${projectId}/simulations`
                )
                .send({

                    name: "Malformed",

                    failedNodeIds: [],

                    graphFingerprint: invalid

                })
                .expect(400);
        }

    });


    // ============================================
    // TEST 34 — STALE SIMULATION PROTECTION
    // ============================================

    it("rejects a stale save after a cosmetic edit and accepts a fresh run", async () => {

        const url = `/api/v1/projects/${projectId}`;


        // Execute original simulation

        const { graphFingerprint } = await simulate();


        // Create a copy of the original graph

        const changed = structuredClone(testGraph);


        // Modify only the position of a component

        changed.nodes[0].position.x += 10;


        // Save the modified infrastructure

        await agent
            .put(`${url}/graph`)
            .send(changed)
            .expect(200);


        // Attempt to save the outdated simulation

        const stale = await agent
            .post(`${url}/simulations`)
            .send({

                name: "Stale",

                failedNodeIds: [],

                graphFingerprint

            })
            .expect(409);


        // Verify stale simulation error

        expect(stale.body.error.code)
            .toBe("STALE_SIMULATION");


        // Verify rejected simulation was not stored

        expect(
            await Simulation.countDocuments({
                projectId
            })
        ).toBe(0);


        // Execute a fresh simulation

        const fresh = await simulate(["db-1"]);


        // Verify fingerprint has changed

        expect(fresh.graphFingerprint)
            .not.toBe(graphFingerprint);


        // Save the updated simulation

        const saved = await agent
            .post(`${url}/simulations`)
            .send({

                name: "Fresh run",

                failedNodeIds: fresh.failedNodeIds,

                graphFingerprint:
                    fresh.graphFingerprint

            })
            .expect(201);


        // Verify updated graph snapshot

        expect(
            saved.body.data.graphSnapshot.nodes[0].position.x
        ).toBe(
            changed.nodes[0].position.x
        );


        // Verify failed component IDs

        expect(
            saved.body.data.failedNodeIds
        ).toEqual(["db-1"]);

    });

});