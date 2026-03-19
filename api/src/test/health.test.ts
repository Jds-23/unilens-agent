import { describe, it, expect, vi, beforeEach } from "vitest";

const mockConfig = {
  REDIS_URL: "redis://localhost:6379",
  ENVIO_GRAPHQL_URL: "https://test.example.com/graphql",
  ENVIO_API_TOKEN: "token",
  ETHEREUM_RPC_URL: "https://eth.example.com",
  TEMPO_RECIPIENT_ADDRESS: "0x1234",
  PORT: 3000,
};

function mockDeps(overrides?: {
  redisPing?: unknown;
  envioPing?: unknown;
}) {
  vi.doMock("../lib/config.js", () => ({ config: mockConfig }));

  vi.doMock("../lib/logger.js", () => ({
    logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() },
  }));

  vi.doMock("../cache/redis.js", () => ({
    createRedisClient: () => ({
      ping: vi.fn().mockResolvedValue(overrides && "redisPing" in overrides ? overrides.redisPing : "PONG"),
      get: vi.fn(),
      set: vi.fn(),
      disconnect: vi.fn(),
    }),
  }));

  vi.doMock("../services/envio.js", () => ({
    createEnvioClient: () => ({
      ping: vi.fn().mockResolvedValue(overrides?.envioPing ?? true),
    }),
  }));
}

describe("GET /health (basic)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("returns 200 with status ok", async () => {
    mockDeps();
    const { default: app } = await import("../index.js");
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(body.chain).toBe("ethereum");
  });

  it("includes x-correlation-id header in response", async () => {
    mockDeps();
    const { default: app } = await import("../index.js");
    const res = await app.request("/health");
    const correlationId = res.headers.get("x-correlation-id");
    expect(correlationId).toBeTruthy();
    expect(correlationId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
  });

  it("passes through incoming x-correlation-id header", async () => {
    mockDeps();
    const { default: app } = await import("../index.js");
    const incomingId = "test-correlation-id-123";
    const res = await app.request("/health", {
      headers: { "x-correlation-id": incomingId },
    });
    const correlationId = res.headers.get("x-correlation-id");
    expect(correlationId).toBe(incomingId);
  });
});

describe("GET /health (enhanced)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("includes redis and envio status when dependencies are healthy", async () => {
    mockDeps();
    const { default: app } = await import("../index.js");
    const res = await app.request("/health");
    const body = await res.json();

    expect(body.status).toBe("ok");
    expect(body.chain).toBe("ethereum");
    expect(body.dependencies.redis).toBe("connected");
    expect(body.dependencies.envio).toBe("reachable");
  });

  it("reports degraded status when redis is down", async () => {
    mockDeps({ redisPing: null });
    const { default: app } = await import("../index.js");
    const res = await app.request("/health");
    const body = await res.json();

    expect(body.status).toBe("degraded");
    expect(body.dependencies.redis).toBe("disconnected");
  });

  it("reports degraded status when envio is unreachable", async () => {
    mockDeps({ envioPing: false });
    const { default: app } = await import("../index.js");
    const res = await app.request("/health");
    const body = await res.json();

    expect(body.status).toBe("degraded");
    expect(body.dependencies.envio).toBe("unreachable");
  });
});
