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
import bcrypt from "bcryptjs";

import { MongoMemoryServer } from "mongodb-memory-server";

import app from "../src/app.js";
import User from "../src/models/User.js";

let mongoServer;

const testUser = {
    name: "Test User",
    email: "test@cascade.example",
    password: "TestPassword@123"
};

beforeAll(async () => {
    process.env.JWT_SECRET =
        "cascade-testing-secret-not-for-production";

    process.env.JWT_EXPIRES_IN = "7d";

    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri(), {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
    });

    await User.init();
}, 120000);

beforeEach(async () => {
    await User.deleteMany({});
});

afterAll(async () => {
    await mongoose.disconnect();

    if (mongoServer) {
        await mongoServer.stop();
    }
});

describe("Authentication API", () => {
    it("registers a new user", async () => {
        const response = await request(app)
            .post("/api/v1/auth/register")
            .send(testUser);

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.user.email)
            .toBe(testUser.email);

        expect(response.body.data.user.passwordHash)
            .toBeUndefined();

        expect(response.headers["set-cookie"])
            .toBeDefined();
    });

    it("stores a hashed password", async () => {
        await request(app)
            .post("/api/v1/auth/register")
            .send(testUser);

        const user = await User.findOne({
            email: testUser.email
        }).select("+passwordHash");

        expect(user.passwordHash)
            .not.toBe(testUser.password);

        const matches = await bcrypt.compare(
            testUser.password,
            user.passwordHash
        );

        expect(matches).toBe(true);
    });

    it("rejects duplicate email addresses", async () => {
        await request(app)
            .post("/api/v1/auth/register")
            .send(testUser);

        const response = await request(app)
            .post("/api/v1/auth/register")
            .send(testUser);

        expect(response.status).toBe(409);
        expect(response.body.error.code)
            .toBe("EMAIL_EXISTS");
    });

    it("rejects an invalid email", async () => {
        const response = await request(app)
            .post("/api/v1/auth/register")
            .send({
                ...testUser,
                email: "invalid-email"
            });

        expect(response.status).toBe(400);
    });

    it("rejects a short password", async () => {
        const response = await request(app)
            .post("/api/v1/auth/register")
            .send({
                ...testUser,
                password: "123"
            });

        expect(response.status).toBe(400);
    });

    it("logs in with valid credentials", async () => {
        await request(app)
            .post("/api/v1/auth/register")
            .send(testUser);

        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: testUser.email,
                password: testUser.password
            });

        expect(response.status).toBe(200);
        expect(response.headers["set-cookie"])
            .toBeDefined();
    });

    it("rejects an incorrect password", async () => {
        await request(app)
            .post("/api/v1/auth/register")
            .send(testUser);

        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: testUser.email,
                password: "WrongPassword"
            });

        expect(response.status).toBe(401);
    }, 15000);

    it("rejects unauthenticated requests", async () => {
        const response = await request(app)
            .get("/api/v1/auth/me");

        expect(response.status).toBe(401);
    });

    it("returns the authenticated user", async () => {
        const agent = request.agent(app);

        await agent
            .post("/api/v1/auth/register")
            .send(testUser);

        const response = await agent
            .get("/api/v1/auth/me");

        expect(response.status).toBe(200);
        expect(response.body.data.user.email)
            .toBe(testUser.email);
    });

    it("clears the session on logout", async () => {
        const agent = request.agent(app);

        await agent
            .post("/api/v1/auth/register")
            .send(testUser);

        const logoutResponse = await agent
            .post("/api/v1/auth/logout").set("Origin", process.env.CLIENT_URL || "http://localhost:5173");

        expect(logoutResponse.status).toBe(200);

        const response = await agent
            .get("/api/v1/auth/me");

        expect(response.status).toBe(401);
    });

    it("rejects an invalid authentication token", async () => {
        const response = await request(app)
            .get("/api/v1/auth/me")
            .set("Cookie", "cascade_token=invalid-token");

        expect(response.status).toBe(401);
    });

    it("rejects requests from an unauthorized origin", async () => {
        const response = await request(app)
            .post("/api/v1/auth/register")
            .set("Origin", "https://untrusted.example")
            .send(testUser);

        expect(response.status).toBe(403);
    });
});