import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { fetchUnifiedDomainResults, upsertContentItems } from "../services/externalContentService.js";
import { buildCrossDomainBridges } from "../services/recommendationService.js";
import { generateExplanation } from "../services/aiService.js";

export const search = async (req: Request, res: Response) => {
  const { q } = z.object({ q: z.string().min(2) }).parse(req.query);
  const items = await upsertContentItems(await fetchUnifiedDomainResults(q));
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  const recentInteractions = await prisma.userItemInteraction.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: "desc" },
    take: 8,
    include: { item: true }
  });
  const explanation = await generateExplanation({
    prompt: `Interpret this natural-language search and explain the taste intent: ${q}`,
    tasteProfile: user?.tasteVector ?? {},
    retrieval: items.slice(0, 6),
    recentInteractions,
    crossDomainPatterns: await buildCrossDomainBridges(req.user!.id)
  });
  res.json({ items, explanation });
};
