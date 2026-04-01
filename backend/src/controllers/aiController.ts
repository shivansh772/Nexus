import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { generateExplanation } from "../services/aiService.js";
import { buildCrossDomainBridges, getFeedForUser } from "../services/recommendationService.js";

export const chat = async (req: Request, res: Response) => {
  const { message } = z.object({ message: z.string().min(2) }).parse(req.body);
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  const recentInteractions = await prisma.userItemInteraction.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: "desc" },
    take: 8,
    include: { item: true }
  });
  const retrieval = await getFeedForUser(req.user!.id, message);
  const reply = await generateExplanation({
    prompt: message,
    tasteProfile: user?.tasteVector ?? {},
    retrieval: retrieval.slice(0, 8),
    recentInteractions,
    crossDomainPatterns: await buildCrossDomainBridges(req.user!.id)
  });
  res.json({ message: reply, retrieval: retrieval.slice(0, 8) });
};
