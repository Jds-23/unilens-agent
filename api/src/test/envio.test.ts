import { describe, it, expect, vi, beforeEach } from "vitest";

describe("envio service", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("ping returns true when GraphQL endpoint responds", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: { __typename: "query_root" } }),
    });

    const { createEnvioClient } = await import("../services/envio.js");
    const client = createEnvioClient("https://test.example.com/graphql", "token");
    const result = await client.ping();
    expect(result).toBe(true);
  });

  it("ping returns false when endpoint is unreachable", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("fetch failed"));

    vi.doMock("../lib/logger.js", () => ({
      logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() },
    }));

    const { createEnvioClient } = await import("../services/envio.js");
    const client = createEnvioClient("https://test.example.com/graphql", "token");
    const result = await client.ping();
    expect(result).toBe(false);
  });

  it("sends correct GraphQL introspection query", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: { __typename: "query_root" } }),
    });
    global.fetch = mockFetch;

    const { createEnvioClient } = await import("../services/envio.js");
    const client = createEnvioClient("https://test.example.com/graphql", "my-token");
    await client.ping();

    expect(mockFetch).toHaveBeenCalledWith(
      "https://test.example.com/graphql",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          "Content-Type": "application/json",
        }),
        body: expect.stringContaining("__typename"),
      }),
    );
  });
});
