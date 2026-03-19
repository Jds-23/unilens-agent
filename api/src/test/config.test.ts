import { describe, it, expect, vi, beforeEach } from "vitest";

describe("config", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("loads config when all required vars are present", async () => {
    vi.stubEnv("ENVIO_API_TOKEN", "test-token");
    vi.stubEnv("ENVIO_GRAPHQL_URL", "https://test.example.com/graphql");
    vi.stubEnv("REDIS_URL", "redis://localhost:6379");
    vi.stubEnv("ETHEREUM_RPC_URL", "https://eth-mainnet.example.com");
    vi.stubEnv("TEMPO_RECIPIENT_ADDRESS", "0x1234");

    const { config } = await import("../lib/config.js");

    expect(config.ENVIO_API_TOKEN).toBe("test-token");
    expect(config.ENVIO_GRAPHQL_URL).toBe("https://test.example.com/graphql");
    expect(config.REDIS_URL).toBe("redis://localhost:6379");
    expect(config.ETHEREUM_RPC_URL).toBe("https://eth-mainnet.example.com");
    expect(config.TEMPO_RECIPIENT_ADDRESS).toBe("0x1234");
    expect(config.PORT).toBe(3000);

    vi.unstubAllEnvs();
  });

  it("uses default PORT when not specified", async () => {
    vi.stubEnv("ENVIO_API_TOKEN", "test-token");
    vi.stubEnv("ENVIO_GRAPHQL_URL", "https://test.example.com/graphql");
    vi.stubEnv("REDIS_URL", "redis://localhost:6379");
    vi.stubEnv("ETHEREUM_RPC_URL", "https://eth-mainnet.example.com");
    vi.stubEnv("TEMPO_RECIPIENT_ADDRESS", "0x1234");
    delete process.env.PORT;

    const { config } = await import("../lib/config.js");
    expect(config.PORT).toBe(3000);

    vi.unstubAllEnvs();
  });

  it("uses custom PORT when specified", async () => {
    vi.stubEnv("ENVIO_API_TOKEN", "test-token");
    vi.stubEnv("ENVIO_GRAPHQL_URL", "https://test.example.com/graphql");
    vi.stubEnv("REDIS_URL", "redis://localhost:6379");
    vi.stubEnv("ETHEREUM_RPC_URL", "https://eth-mainnet.example.com");
    vi.stubEnv("TEMPO_RECIPIENT_ADDRESS", "0x1234");
    vi.stubEnv("PORT", "4000");

    const { config } = await import("../lib/config.js");
    expect(config.PORT).toBe(4000);

    vi.unstubAllEnvs();
  });

  it("throws when required vars are missing", async () => {
    delete process.env.ENVIO_API_TOKEN;
    delete process.env.ENVIO_GRAPHQL_URL;
    delete process.env.REDIS_URL;
    delete process.env.ETHEREUM_RPC_URL;
    delete process.env.TEMPO_RECIPIENT_ADDRESS;

    await expect(import("../lib/config.js")).rejects.toThrow(
      /missing required environment variables/i,
    );
  });

  it("EXTERNAL_API_KEY is optional", async () => {
    vi.stubEnv("ENVIO_API_TOKEN", "test-token");
    vi.stubEnv("ENVIO_GRAPHQL_URL", "https://test.example.com/graphql");
    vi.stubEnv("REDIS_URL", "redis://localhost:6379");
    vi.stubEnv("ETHEREUM_RPC_URL", "https://eth-mainnet.example.com");
    vi.stubEnv("TEMPO_RECIPIENT_ADDRESS", "0x1234");
    delete process.env.EXTERNAL_API_KEY;

    const { config } = await import("../lib/config.js");
    expect(config.EXTERNAL_API_KEY).toBeUndefined();

    vi.unstubAllEnvs();
  });

  it("config object is frozen", async () => {
    vi.stubEnv("ENVIO_API_TOKEN", "test-token");
    vi.stubEnv("ENVIO_GRAPHQL_URL", "https://test.example.com/graphql");
    vi.stubEnv("REDIS_URL", "redis://localhost:6379");
    vi.stubEnv("ETHEREUM_RPC_URL", "https://eth-mainnet.example.com");
    vi.stubEnv("TEMPO_RECIPIENT_ADDRESS", "0x1234");

    const { config } = await import("../lib/config.js");
    expect(() => {
      (config as Record<string, unknown>).PORT = 9999;
    }).toThrow();

    vi.unstubAllEnvs();
  });
});
