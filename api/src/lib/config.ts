const REQUIRED_VARS = [
  "ENVIO_API_TOKEN",
  "ENVIO_GRAPHQL_URL",
  "REDIS_URL",
  "ETHEREUM_RPC_URL",
  "TEMPO_RECIPIENT_ADDRESS",
] as const;

function loadConfig() {
  const missing = REQUIRED_VARS.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`,
    );
  }

  return Object.freeze({
    ENVIO_API_TOKEN: process.env.ENVIO_API_TOKEN!,
    ENVIO_GRAPHQL_URL: process.env.ENVIO_GRAPHQL_URL!,
    REDIS_URL: process.env.REDIS_URL!,
    ETHEREUM_RPC_URL: process.env.ETHEREUM_RPC_URL!,
    TEMPO_RECIPIENT_ADDRESS: process.env.TEMPO_RECIPIENT_ADDRESS!,
    EXTERNAL_API_KEY: process.env.EXTERNAL_API_KEY,
    PORT: process.env.PORT ? parseInt(process.env.PORT, 10) : 3000,
  });
}

export const config = loadConfig();

export type Config = typeof config;
