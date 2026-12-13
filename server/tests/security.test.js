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
    MongoMemoryServer
} from "mongodb-memory-server";

import app from "../src/app.js";
import User from "../src/models/User.js";
import Project from "../src/models/Project.js";

const ORIGIN = "http://localhost:5173";

let mongoServer;
let agent;

beforeAll(async () => {
    process.env.JWT_SECRET =
        "cascade-security-testing-secret-123456789";

    process.env.JWT_EXPIRES_IN = "7d";
    process.env.CLIENT_URL = ORIGIN;

    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(
        mongoServer.getUri()
    );

    await User.init();

}, 120000);

beforeEach(async () => {
    await Project.deleteMany({});
    await User.deleteMany({});

    agent = request.agent(app);

    const response = await agent
        .post("/api/v1/auth/register")
        .set("Origin", ORIGIN)
        .send({
            name: "Security Test",
            email: "security@example.com",
            password: "SecurityTest123"
        });

    expect(response.status).toBe(201);
});

afterAll(async () => {
    await mongoose.disconnect();

    if (mongoServer) {
        await mongoServer.stop();
    }
});

describe("API security", () => {

    it("removes the Express identification header", async () => {
        const response = await request(app).get("/");

        expect(
            response.headers["x-powered-by"]
        ).toBeUndefined();
    });

    it("sets security headers", async () => {
        const response = await request(app).get("/");

        expect(
            response.headers["x-content-type-options"]
        ).toBe("nosniff");
    });

    it("rejects malformed JSON", async () => {
        const response = await request(app)
            .post("/api/v1/auth/login")
            .set("Content-Type", "application/json")
            .send('{"email":');

        expect(response.status).toBe(400);

        expect(response.body.error.code)
            .toBe("INVALID_JSON");
    });

    it("rejects oversized request payloads", async () => {
        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: "test@example.com",
                password: "a".repeat(1100000)
            });

        expect(response.status).toBe(413);
    });

    it("rejects unauthenticated project access", async () => {
        const response = await request(app)
            .get("/api/v1/projects");

        expect(response.status).toBe(401);
    });

    it("rejects authenticated mutations without origin", async () => {
        const response = await agent
            .post("/api/v1/projects")
            .send({
                name: "Invalid origin test"
            });

        expect(response.status).toBe(403);
    });

    it("rejects an unauthorized origin", async () => {
        const response = await agent
            .post("/api/v1/projects")
            .set("Origin", "https://untrusted.example")
            .send({
                name: "Invalid origin test"
            });

        expect(response.status).toBe(403);
    });

    it("accepts the configured origin", async () => {
        const response = await agent
            .post("/api/v1/projects")
            .set("Origin", ORIGIN)
            .send({
                name: "Valid origin test"
            });

        expect(response.status).toBe(201);
    });

    it("rejects MongoDB operator objects", async () => {
        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: { $ne: null },
                password: "SecurityTest123"
            });

        expect(response.status).toBe(400);
    });

    it("rejects invalid authentication cookies", async () => {
        const response = await request(app)
            .get("/api/v1/auth/me")
            .set(
                "Cookie",
                "cascade_token=invalid-token"
            );

        expect(response.status).toBe(401);
    });

    it("does not expose password hashes", async () => {
        const response = await agent
            .get("/api/v1/auth/me");

        expect(response.status).toBe(200);

        expect(
            response.body.data.user.passwordHash
        ).toBeUndefined();
    });

    it("does not expose stack traces", async () => {
        const response = await request(app)
            .get("/invalid-route");

        expect(response.status).toBe(404);

        expect(
            response.body.error.stack
        ).toBeUndefined();
    });

    it("sets an HttpOnly authentication cookie", async () => {
        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: "security@example.com",
                password: "SecurityTest123"
            });

        expect(response.status).toBe(200);

        const cookies =
            response.headers["set-cookie"];

        expect(
            cookies.some(cookie =>
                cookie.includes("HttpOnly")
            )
        ).toBe(true);
    });

});