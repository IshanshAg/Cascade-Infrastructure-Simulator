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
import { MongoMemoryServer } from "mongodb-memory-server";

import app from "../src/app.js";
import User from "../src/models/User.js";
import Project from "../src/models/Project.js";
import Simulation from "../src/models/Simulation.js";

let mongoServer;
let agent;

const projectData = {
    name: "Test Infrastructure",
    description: "Project integration test"
};

const createProject = async () => {
    const response = await agent
        .post("/api/v1/projects")
        .send(projectData);

    expect(response.status).toBe(201);

    return response.body.data.project;
};

beforeAll(async () => {
    process.env.JWT_SECRET =
        "cascade-project-testing-secret-not-production";

    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri());
    await User.init();
}, 120000);

beforeEach(async () => {
    await Simulation.deleteMany({});
    await Project.deleteMany({});
    await User.deleteMany({});

    agent = request.agent(app);

    const response = await agent
        .post("/api/v1/auth/register")
        .send({
            name: "Project Test User",
            email: "project-test@example.com",
            password: "TestPassword123"
        });

    expect(response.status).toBe(201);
});

afterAll(async () => {
    await mongoose.disconnect();

    if (mongoServer) {
        await mongoServer.stop();
    }
});

describe("Project API", () => {
    it("rejects unauthenticated requests", async () => {
        const response = await request(app)
            .get("/api/v1/projects");

        expect(response.status).toBe(401);
    });

    it("creates a project", async () => {
        const project = await createProject();

        expect(project.name).toBe(projectData.name);
        expect(project.nodes).toEqual([]);
        expect(project.edges).toEqual([]);
    });

    it("rejects an empty project name", async () => {
        const response = await agent
            .post("/api/v1/projects")
            .send({ name: "" });

        expect(response.status).toBe(400);
    });

    it("lists the user's projects", async () => {
        await createProject();

        const response = await agent
            .get("/api/v1/projects");

        expect(response.status).toBe(200);
        expect(response.body.data.projects).toHaveLength(1);

        expect(response.body.data.projects[0].nodeCount)
            .toBe(0);
    });

    it("retrieves a project by ID", async () => {
        const project = await createProject();

        const response = await agent
            .get(`/api/v1/projects/${project._id}`);

        expect(response.status).toBe(200);
        expect(response.body.data.project.name)
            .toBe(projectData.name);
    });

    it("updates project details", async () => {
        const project = await createProject();

        const response = await agent
            .patch(`/api/v1/projects/${project._id}`)
            .send({ name: "Updated Infrastructure" });

        expect(response.status).toBe(200);
        expect(response.body.data.project.name)
            .toBe("Updated Infrastructure");
    });

    it("rejects invalid MongoDB IDs", async () => {
        const response = await agent
            .get("/api/v1/projects/invalid-id");

        expect(response.status).toBe(400);
    });

    it("returns 404 for a missing project", async () => {
        const id = new mongoose.Types.ObjectId();

        const response = await agent
            .get(`/api/v1/projects/${id}`);

        expect(response.status).toBe(404);
    });

    it("prevents access to another user's project", async () => {
        const project = await createProject();

        const otherAgent = request.agent(app);

        const registration = await otherAgent
            .post("/api/v1/auth/register")
            .send({
                name: "Other User",
                email: "other@example.com",
                password: "OtherPassword123"
            });

        expect(registration.status).toBe(201);

        const url = `/api/v1/projects/${project._id}`;

        const list = await otherAgent.get("/api/v1/projects");
        expect(list.body.data.projects).toHaveLength(0);

        const read = await otherAgent.get(url);
        expect(read.status).toBe(404);

        const update = await otherAgent
            .patch(url)
            .send({ name: "Unauthorized Update" });

        expect(update.status).toBe(404);

        const save = await otherAgent
            .put(`${url}/graph`)
            .send({ nodes: [], edges: [] });

        expect(save.status).toBe(404);

        const remove = await otherAgent.delete(url);
        expect(remove.status).toBe(404);
    });

    it("saves a valid infrastructure graph", async () => {
        const project = await createProject();

        const graph = {
            nodes: [
                {
                    id: "db-1",
                    type: "database",
                    data: {
                        label: "Database",
                        description: ""
                    },
                    position: { x: 100, y: 100 }
                }
            ],
            edges: []
        };

        const response = await agent
            .put(`/api/v1/projects/${project._id}/graph`)
            .send(graph);

        expect(response.status).toBe(200);
        expect(response.body.data.project.nodes)
            .toHaveLength(1);

        const stored = await Project.findById(project._id);
        expect(stored.nodes[0].id).toBe("db-1");
    });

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

        expect(await Project.findById(project._id))
            .toBeNull();

        expect(await Simulation.countDocuments({
            projectId: project._id
        })).toBe(0);
    });
});