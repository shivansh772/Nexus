import Redis from "ioredis";
import { Redis } from "ioredis";
import { env } from "./env.js";

declare global {
  var redisClient: Redis | undefined;
}

export const redis =
  global.redisClient ??
  new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 2,
    enableReadyCheck: true
    enableReadyCheck: false,
    lazyConnect: true
  });

if (process.env.NODE_ENV !== "production") {
  global.redisClient = redis;
}

