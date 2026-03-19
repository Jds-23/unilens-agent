import { describe, it, expect, vi, beforeEach } from "vitest";

describe("request logger middleware", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("logs request start and completion", async () => {
    const logCalls: Record<string, unknown>[] = [];
    const mockInfo = vi.fn((...args: unknown[]) => {
      if (typeof args[0] === "object" && args[0] !== null) {
        logCalls.push(args[0] as Record<string, unknown>);
      }
    });

    vi.doMock("../lib/logger.js", () => ({
      logger: { info: mockInfo, error: vi.fn(), warn: vi.fn(), debug: vi.fn() },
    }));

    const { default: app } = await import("../index.js");

    await app.request("/health");

    const incomingLog = logCalls.find((l) => l.msg === "incoming request");
    const completedLog = logCalls.find((l) => l.msg === "request completed");

    expect(incomingLog).toBeDefined();
    expect(incomingLog!.method).toBe("GET");
    expect(incomingLog!.path).toBe("/health");
    expect(incomingLog!.correlationId).toBeTruthy();

    expect(completedLog).toBeDefined();
    expect(completedLog!.statusCode).toBe(200);
    expect(typeof completedLog!.duration).toBe("number");
  });
});
