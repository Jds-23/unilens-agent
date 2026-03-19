import { Hono } from "hono";
import { createRedisClient } from "../cache/redis.js";
import { createEnvioClient } from "../services/envio.js";
import { config } from "../lib/config.js";

const health = new Hono();

health.get("/health", async (c) => {
  const redis = createRedisClient(config.REDIS_URL);
  const envio = createEnvioClient(config.ENVIO_GRAPHQL_URL, config.ENVIO_API_TOKEN);

  const [redisResult, envioResult] = await Promise.allSettled([
    redis.ping(),
    envio.ping(),
  ]);

  const redisOk =
    redisResult.status === "fulfilled" && redisResult.value === "PONG";
  const envioOk =
    envioResult.status === "fulfilled" && envioResult.value === true;

  const status = redisOk && envioOk ? "ok" : "degraded";

  return c.json({
    status,
    chain: "ethereum",
    dependencies: {
      redis: redisOk ? "connected" : "disconnected",
      envio: envioOk ? "reachable" : "unreachable",
    },
  });
});

export default health;
