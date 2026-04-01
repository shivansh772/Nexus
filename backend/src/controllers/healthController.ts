import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { redis } from "../lib/redis.js";

export const health = async (_req: Request, res: Response) => {
  await prisma.$queryRaw`SELECT 1`;
  await redis.ping();
  res.json({ status: "ok", service: "nexus-backend", timestamp: new Date().toISOString() });
};
