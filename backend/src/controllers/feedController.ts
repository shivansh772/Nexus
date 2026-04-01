import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { buildCrossDomainBridges, getFeedForUser, recordInteraction } from "../services/recommendationService.js";
import { exportTasteProfile } from "../services/importService.js";

export const getUnifiedFeed = async (req: Request, res: Response) => {
  const query = z
    .object({
      query: z.string().optional(),
      page: z.coerce.number().min(0).default(0),
      limit: z.coerce.number().min(1).max(30).default(12)
    })
    .parse(req.query);
  const feed = await getFeedForUser(req.user!.id, query.query);
  const bridges = await buildCrossDomainBridges(req.user!.id);
  const start = query.page * query.limit;
  res.json({ items: feed.slice(start, start + query.limit), bridges, nextPage: start + query.limit < feed.length ? query.page + 1 : null });
};

export const saveInteraction = async (req: Request, res: Response) => {
  const payload = z
    .object({
      itemId: z.string(),
      interactionType: z.enum(["VIEW", "LIKE", "DISLIKE", "SAVE", "SHARE", "COMPLETE", "SKIP"]),
      rating: z.number().optional(),
      dwellTime: z.number().optional()
    })
    .parse(req.body);

  const interaction = await recordInteraction({ ...payload, userId: req.user!.id });
  if (payload.interactionType === "SAVE") {
    await prisma.savedItem.upsert({
      where: {
        userId_itemId: {
          userId: req.user!.id,
          itemId: payload.itemId
        }
      },
      update: {},
      create: {
        userId: req.user!.id,
        itemId: payload.itemId
      }
    });
  }
  res.status(201).json(interaction);
};

export const exportProfile = async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  res.json(await exportTasteProfile(user?.tasteVector ?? {}));
};
