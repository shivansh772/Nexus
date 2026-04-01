import cron from "node-cron";
import { prisma } from "../lib/prisma.js";
import { fetchUnifiedDomainResults, upsertContentItems } from "../services/externalContentService.js";
import { sendWeeklyDigest } from "../services/emailService.js";

export const startWorkers = () => {
  cron.schedule("0 4 * * *", async () => {
    const items = await fetchUnifiedDomainResults("editorial picks");
    await upsertContentItems(items);
  });

  cron.schedule("0 8 * * 1", async () => {
    const users = await prisma.user.findMany({ take: 50, orderBy: { createdAt: "desc" } });
    await Promise.all(users.map((user) => sendWeeklyDigest(user.id)));
  });
};
