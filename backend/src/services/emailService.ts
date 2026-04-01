import { prisma } from "../lib/prisma.js";
import { buildDigestPrompt } from "./aiService.js";
import { buildCrossDomainBridges, getFeedForUser } from "./recommendationService.js";

export const sendWeeklyDigest = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;

  const recommendations = await getFeedForUser(userId);
  const recentInteractions = await prisma.userItemInteraction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: { item: true }
  });
  const digest = await buildDigestPrompt({
    tasteProfile: user.tasteVector,
    topRecommendations: recommendations.slice(0, 5),
    recentInteractions,
    crossDomainPatterns: await buildCrossDomainBridges(userId)
  });

  await prisma.digestLog.create({
    data: {
      userId,
      type: "weekly",
      payload: {
        message: digest,
        recommendationIds: recommendations.slice(0, 5).map((item) => item.id)
      }
    }
  });

  return {
    to: user.email,
    subject: "Your Nexus Weekly Digest",
    html: `<p>${digest}</p>`
  };
};
