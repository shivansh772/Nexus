import { prisma } from "../lib/prisma.js";

export const followUser = async (followerId: string, followingId: string) =>
  prisma.follow.upsert({
    where: {
      followerId_followingId: {
        followerId,
        followingId
      }
    },
    update: {},
    create: { followerId, followingId }
  });

export const getSocialFeed = async (userId: string) => {
  const following = await prisma.follow.findMany({
    where: { followerId: userId },
    include: {
      following: {
        include: {
          savedItems: {
            take: 8,
            orderBy: { createdAt: "desc" },
            include: { item: true }
          }
        }
      }
    }
  });

  return following.flatMap((item) =>
    item.following.savedItems.map((saved) => ({
      user: {
        id: item.following.id,
        name: item.following.name,
        avatarUrl: item.following.avatarUrl
      },
      savedAt: saved.createdAt,
      item: saved.item
    }))
  );
};
