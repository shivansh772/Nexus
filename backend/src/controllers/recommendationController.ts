import type { Request, Response } from "express";
import { z } from "zod";
import { getRecommendationsByType } from "../services/recommendationService.js";

export const getRecommendations = async (req: Request, res: Response) => {
  const { type } = z.object({
    type: z.enum(["MUSIC", "FILM", "PODCAST", "NEWS", "VIDEO", "BOOK"])
  }).parse(req.params);

  const items = await getRecommendationsByType(req.user!.id, type);
  res.json({ items, type });
};
