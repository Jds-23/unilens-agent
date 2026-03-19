import Redis from "ioredis";
import { logger } from "../lib/logger.js";

export interface RedisClient {
  ping(): Promise<string | null>;
  get<T = unknown>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds: number): Promise<boolean>;
  disconnect(): Promise<void>;
}

export function createRedisClient(url: string): RedisClient {
  const redis = new Redis(url, { maxRetriesPerRequest: 3 });

  redis.on("error", (err) => {
    logger.error({ err, msg: "redis connection error" });
  });

  return {
    async ping() {
      try {
        return await redis.ping();
      } catch (err) {
        logger.error({ err, msg: "redis ping failed" });
        return null;
      }
    },

    async get<T = unknown>(key: string): Promise<T | null> {
      try {
        const raw = await redis.get(key);
        if (raw === null) return null;
        return JSON.parse(raw) as T;
      } catch (err) {
        logger.error({ err, msg: "redis get failed", key });
        return null;
      }
    },

    async set(key: string, value: unknown, ttlSeconds: number) {
      try {
        await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
        return true;
      } catch (err) {
        logger.error({ err, msg: "redis set failed", key });
        return false;
      }
    },

    async disconnect() {
      await redis.quit();
    },
  };
}
