import { describe, it, expect } from "vitest";
import request from "supertest";

import app from "../src/app.js";

describe("Cascade API", () => {
    it("returns the API welcome message", async () => {
        const response = await request(app).get("/");

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Cascade API");
    });

    it("returns 404 for an unknown route", async () => {
        const response = await request(app)
            .get("/api/v1/invalid");

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("reports unavailable database connection", async () => {
        const response = await request(app)
            .get("/api/v1/health");

        expect(response.status).toBe(503);
        expect(response.body.database).toBe("disconnected");
    });
});