import { createMiddleware } from "hono/factory";
import { logger } from "../lib/logger.js";

export const requestLogger = createMiddleware(async (c, next) => {
  const correlationId =
    c.req.header("x-correlation-id") ?? crypto.randomUUID();
  c.set("correlationId", correlationId);
  c.header("x-correlation-id", correlationId);

  const start = performance.now();

  logger.info({
    msg: "incoming request",
    method: c.req.method,
    path: c.req.path,
    correlationId,
  });

  await next();

  const duration = Math.round(performance.now() - start);

  logger.info({
    msg: "request completed",
    method: c.req.method,
    path: c.req.path,
    statusCode: c.res.status,
    duration,
    correlationId,
  });
});
