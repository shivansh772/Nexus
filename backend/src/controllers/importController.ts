import type { Request, Response } from "express";
import { z } from "zod";
import { importSpotifyProfile } from "../services/importService.js";

export const importSpotify = async (req: Request, res: Response) => {
  const payload = z.object({ data: z.unknown() }).parse(req.body);
  res.json(await importSpotifyProfile(payload.data));
};
