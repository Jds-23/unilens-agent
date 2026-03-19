import { describe, it, expect } from "vitest";
import app from "../index.js";

describe("GET /health", () => {
  it("returns 200 with status ok", async () => {
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ status: "ok", chain: "ethereum" });
  });

  it("includes x-correlation-id header in response", async () => {
    const res = await app.request("/health");
    const correlationId = res.headers.get("x-correlation-id");
    expect(correlationId).toBeTruthy();
    expect(correlationId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
  });

  it("passes through incoming x-correlation-id header", async () => {
    const incomingId = "test-correlation-id-123";
    const res = await app.request("/health", {
      headers: { "x-correlation-id": incomingId },
    });
    const correlationId = res.headers.get("x-correlation-id");
    expect(correlationId).toBe(incomingId);
  });
});
