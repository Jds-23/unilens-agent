import { describe, it, expect, vi, beforeEach } from "vitest";

describe("Redis client (mocked)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("createRedisClient returns a client with expected methods", async () => {
    const mockRedisInstance = {
      ping: vi.fn().mockResolvedValue("PONG"),
      get: vi.fn().mockResolvedValue(null),
      set: vi.fn().mockResolvedValue("OK"),
      quit: vi.fn().mockResolvedValue("OK"),
      on: vi.fn().mockReturnThis(),
      status: "ready",
    };

    vi.doMock("ioredis", () => ({
      default: vi.fn(() => mockRedisInstance),
    }));

    const { createRedisClient } = await import("../cache/redis.js");
    const client = createRedisClient("redis://localhost:6379");

    expect(client).toHaveProperty("ping");
    expect(client).toHaveProperty("get");
    expect(client).toHaveProperty("set");
    expect(client).toHaveProperty("disconnect");
  });

  it("ping returns PONG", async () => {
    const mockRedisInstance = {
      ping: vi.fn().mockResolvedValue("PONG"),
      get: vi.fn(),
      set: vi.fn(),
      quit: vi.fn(),
      on: vi.fn().mockReturnThis(),
      status: "ready",
    };

    vi.doMock("ioredis", () => ({
      default: vi.fn(() => mockRedisInstance),
    }));

    const { createRedisClient } = await import("../cache/redis.js");
    const client = createRedisClient("redis://localhost:6379");
    const result = await client.ping();
    expect(result).toBe("PONG");
  });

  it("get/set round-trips JSON values", async () => {
    const store = new Map<string, string>();
    const mockRedisInstance = {
      ping: vi.fn(),
      get: vi.fn((key: string) =>
        Promise.resolve(store.get(key) ?? null),
      ),
      set: vi.fn((...args: unknown[]) => {
        store.set(args[0] as string, args[1] as string);
        return Promise.resolve("OK");
      }),
      quit: vi.fn(),
      on: vi.fn().mockReturnThis(),
      status: "ready",
    };

    vi.doMock("ioredis", () => ({
      default: vi.fn(() => mockRedisInstance),
    }));

    const { createRedisClient } = await import("../cache/redis.js");
    const client = createRedisClient("redis://localhost:6379");

    await client.set("test-key", { foo: "bar" }, 60);
    const result = await client.get<{ foo: string }>("test-key");
    expect(result).toEqual({ foo: "bar" });
  });

  it("get returns null for missing keys", async () => {
    const mockRedisInstance = {
      ping: vi.fn(),
      get: vi.fn().mockResolvedValue(null),
      set: vi.fn(),
      quit: vi.fn(),
      on: vi.fn().mockReturnThis(),
      status: "ready",
    };

    vi.doMock("ioredis", () => ({
      default: vi.fn(() => mockRedisInstance),
    }));

    const { createRedisClient } = await import("../cache/redis.js");
    const client = createRedisClient("redis://localhost:6379");
    const result = await client.get("nonexistent");
    expect(result).toBeNull();
  });

  it("handles errors gracefully without throwing", async () => {
    const mockRedisInstance = {
      ping: vi.fn().mockRejectedValue(new Error("connection refused")),
      get: vi.fn().mockRejectedValue(new Error("connection refused")),
      set: vi.fn().mockRejectedValue(new Error("connection refused")),
      quit: vi.fn(),
      on: vi.fn().mockReturnThis(),
      status: "ready",
    };

    vi.doMock("ioredis", () => ({
      default: vi.fn(() => mockRedisInstance),
    }));
    vi.doMock("../lib/logger.js", () => ({
      logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() },
    }));

    const { createRedisClient } = await import("../cache/redis.js");
    const client = createRedisClient("redis://localhost:6379");

    const pingResult = await client.ping();
    expect(pingResult).toBeNull();

    const getResult = await client.get("key");
    expect(getResult).toBeNull();

    const setResult = await client.set("key", "value", 60);
    expect(setResult).toBe(false);
  });
});

describe.skipIf(!process.env.REDIS_URL)(
  "Redis client (integration)",
  () => {
    it("ping returns PONG against real Redis", async () => {
      const { createRedisClient } = await import("../cache/redis.js");
      const client = createRedisClient(process.env.REDIS_URL!);
      const result = await client.ping();
      expect(result).toBe("PONG");
      await client.disconnect();
    });
  },
);
