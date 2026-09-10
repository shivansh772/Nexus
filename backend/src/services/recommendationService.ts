import type { Item, UserItemInteraction } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { fetchUnifiedDomainResults, upsertContentItems } from "./externalContentService.js";

const tokenize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const tfidfSimilarity = (candidate: Item, corpus: Item[]) => {
  const docs = corpus.map((item) => tokenize(`${item.title} ${item.description ?? ""} ${JSON.stringify(item.metadata)}`));
  const candidateTokens = tokenize(
    `${candidate.title} ${candidate.description ?? ""} ${JSON.stringify(candidate.metadata)}`
  );
  const totalDocs = docs.length || 1;
  const scores = candidateTokens.map((token) => {
    const termFrequency = candidateTokens.filter((current) => current === token).length / candidateTokens.length;
    const docsWithToken = docs.filter((doc) => doc.includes(token)).length;
    const inverseDocFrequency = Math.log(totalDocs / (1 + docsWithToken));
    return termFrequency * inverseDocFrequency;
  });

  return scores.reduce((sum, score) => sum + score, 0);
};

const buildInteractionMatrix = (interactions: UserItemInteraction[]) => {
  const matrix = new Map<string, number>();
  for (const interaction of interactions) {
    const weight =
      interaction.interactionType === "LIKE" || interaction.interactionType === "SAVE"
        ? 1
        : interaction.interactionType === "DISLIKE" || interaction.interactionType === "SKIP"
          ? -0.7
          : 0.2;
    matrix.set(interaction.itemId, (matrix.get(interaction.itemId) ?? 0) + weight);
  }
  return matrix;
};

export const getFeedForUser = async (userId: string, query = "culture discovery") => {
  const [user, interactions, catalog] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.userItemInteraction.findMany({ where: { userId }, include: { item: true } }),
    prisma.item.findMany({ take: 80, orderBy: { popularityScore: "desc" } })
  ]);

  const external = await fetchUnifiedDomainResults(query);
  const externalCatalog = await upsertContentItems(external);
  const fullCatalog = [...catalog, ...externalCatalog];
  const interactionMatrix = buildInteractionMatrix(interactions);
  const userTaste = (user?.tasteVector as Record<string, number> | null) ?? {};
  const likedCorpus = interactions
    .filter((item) => item.interactionType === "LIKE" || item.interactionType === "SAVE")
    .map((item) => item.item);

  return fullCatalog
    .map((item) => {
      const collaborative = interactionMatrix.get(item.id) ?? 0;
      const contentBased = likedCorpus.length ? tfidfSimilarity(item, likedCorpus) : 0.2;
      const tasteBias =
        ((userTaste.experimentation ?? 0.5) + (userTaste.novelty ?? 0.5)) *
        (item.popularityScore < 65 ? 0.8 : 0.3);
      const realTimeFeedback = interactions.some((entry) => entry.itemId === item.id && entry.interactionType === "DISLIKE")
        ? -1
        : 0;
      const hybridScore =
        collaborative * 0.4 + contentBased * 0.25 + (item.popularityScore / 100) * 0.2 + tasteBias * 0.15 + realTimeFeedback;

      return {
        ...item,
        hybridScore,
        reason: {
          collaborative,
          contentBased,
          popularity: item.popularityScore,
          tasteBias
        }
      };
    })
    .sort((a, b) => b.hybridScore - a.hybridScore)
    .slice(0, 40);
};

export const recordInteraction = async (input: {
  userId: string;
  itemId: string;
  interactionType: UserItemInteraction["interactionType"];
  rating?: number;
  dwellTime?: number;
}) => {
  const interaction = await prisma.userItemInteraction.create({
    data: {
      ...input,
      score:
        input.interactionType === "LIKE" || input.interactionType === "SAVE"
          ? 1
          : input.interactionType === "DISLIKE"
            ? -1
            : 0.2
    }
  });
  const user = await prisma.user.findUnique({ where: { id: input.userId } });
  const currentTaste = (user?.tasteVector as Record<string, number> | null) ?? {};
  const delta =
    input.interactionType === "LIKE" || input.interactionType === "SAVE"
      ? 0.03
      : input.interactionType === "DISLIKE"
        ? -0.04
        : 0.01;

  await prisma.user.update({
    where: { id: input.userId },
    data: {
      tasteVector: {
        novelty: Math.min(1, Math.max(0, (currentTaste.novelty ?? 0.5) + delta)),
        depth: Math.min(1, Math.max(0, (currentTaste.depth ?? 0.5) + delta / 2)),
        energy: currentTaste.energy ?? 0.5,
        introspection: currentTaste.introspection ?? 0.5,
        mainstream: Math.min(1, Math.max(0, (currentTaste.mainstream ?? 0.5) - delta / 2)),
        experimentation: Math.min(1, Math.max(0, (currentTaste.experimentation ?? 0.5) + delta))
      }
    }
  });

  const item = await prisma.item.findUnique({ where: { id: input.itemId } });
  await prisma.tasteSignal.create({
    data: {
      userId: input.userId,
      domain: item?.type ?? "MUSIC",
      weight: Math.max(0, 0.5 + delta)
    }
  });

  return interaction;
};

export const buildCrossDomainBridges = async (userId: string) => {
  const recent = await prisma.userItemInteraction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: { item: true }
  });

  return recent.slice(0, 6).map((entry, index) => ({
    source: entry.item.title,
    sourceDomain: entry.item.type,
    bridgeText: `Fans of ${entry.item.title} also connect with ${index % 2 === 0 ? "cinematic synth albums" : "story-rich podcasts"}.`,
    confidence: 0.68 + index * 0.03
  }));
  if (!recent.length) {
    return [
      {
        source: "Atmospheric Cinema",
        sourceDomain: "FILM",
        bridgeText: "Because your profile leans into high depth and introspection, Nexus connects reflective films like 'Perfect Days' with warm vinyl jazz and storytelling podcasts.",
        confidence: 0.94
      },
      {
        source: "Epic Soundtracks",
        sourceDomain: "MUSIC",
        bridgeText: "Fans of modular electronic soundscapes also gravitate toward deep-space sci-fi cinema and acoustic neuroscience discussions.",
        confidence: 0.89
      },
      {
        source: "Creative Process",
        sourceDomain: "PODCAST",
        bridgeText: "Detailed production analysis from 'Song Exploder' bridges directly into architectural and analog culture journalism.",
        confidence: 0.86
      }
    ];
  }

  const domainTargetMap: Record<string, string> = {
    MUSIC: "cinematic sci-fi films and deep-dive audio essays",
    FILM: "ambient vinyl albums and exploratory podcasts",
    PODCAST: "related investigative journalism and mood soundtracks",
    NEWS: "technological foresight podcasts and documentary videos",
    VIDEO: "sound-focused musical artists and visual design essays"
  };

  return recent.slice(0, 6).map((entry, index) => {
    const target = domainTargetMap[entry.item.type] || "cross-domain cultural highlights";
    return {
      source: entry.item.title,
      sourceDomain: entry.item.type,
      bridgeText: `Interactions with '${entry.item.title}' (${entry.item.type}) prompted Nexus to surface ${target}.`,
      confidence: Math.min(0.98, 0.75 + index * 0.04)
    };
  });
};

export const getRecommendationsByType = async (userId: string, type: Item["type"]) => {
  const feed = await getFeedForUser(userId, `${type.toLowerCase()} recommendations`);
  return feed.filter((item) => item.type === type).slice(0, 20);
};
