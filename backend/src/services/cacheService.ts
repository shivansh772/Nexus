import { redis } from "../lib/redis.js";

export const getCached = async <T>(key: string): Promise<T | null> => {
  const value = await redis.get(key);
  return value ? (JSON.parse(value) as T) : null;
};

export const setCached = async (key: string, value: unknown, ttlSeconds = 900) => {
  await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
};
