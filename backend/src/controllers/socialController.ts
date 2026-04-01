import type { Request, Response } from "express";
import { z } from "zod";
import { followUser, getSocialFeed } from "../services/socialService.js";

export const follow = async (req: Request, res: Response) => {
  const { userId } = z.object({ userId: z.string() }).parse(req.body);
  const result = await followUser(req.user!.id, userId);
  res.status(201).json(result);
};

export const socialFeed = async (req: Request, res: Response) => {
  res.json(await getSocialFeed(req.user!.id));
};
