import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

export const getMe = async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    include: {
      followers: true,
      following: true,
      tasteSignals: true,
      savedItems: {
        take: 8,
        orderBy: { createdAt: "desc" },
        include: { item: true }
      }
    }
  });
  res.json(user);
};

export const updateTaste = async (req: Request, res: Response) => {
  const payload = z.record(z.number().min(0).max(1)).parse(req.body);
  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data: { tasteVector: payload }
  });
  res.json(user);
};

export const getPublicProfile = async (req: Request, res: Response) => {
  const { id, userId } = z.object({ id: z.string().optional(), userId: z.string().optional() }).parse(req.params);
  const resolvedId = id ?? userId;
  const user = await prisma.user.findUnique({
    where: { id: resolvedId },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      bio: true,
      tasteVector: true,
      tasteBadges: true,
      tasteSignals: true,
      savedItems: {
        take: 12,
        orderBy: { createdAt: "desc" },
        include: { item: true }
      }
    }
  });
  res.json(user);
};
