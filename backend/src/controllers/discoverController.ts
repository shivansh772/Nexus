import type { Request, Response } from "express";
import { upsertContentItems, fetchUnifiedDomainResults } from "../services/externalContentService.js";

export const getTrending = async (_req: Request, res: Response) => {
  const items = await upsertContentItems(await fetchUnifiedDomainResults("trending now"));
  res.json({ items: items.slice(0, 20) });
};
