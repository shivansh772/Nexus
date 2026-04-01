import axios from "axios";
import { prisma } from "../lib/prisma.js";
import { env } from "../lib/env.js";
import { getCached, setCached } from "./cacheService.js";

type DomainItem = {
  externalId: string;
  source: string;
  type: "MUSIC" | "FILM" | "PODCAST" | "NEWS" | "VIDEO";
  title: string;
  description?: string;
  url: string;
  imageUrl?: string;
  metadata: Record<string, unknown>;
  popularityScore?: number;
  publishedAt?: Date;
};

const fallbackItems: DomainItem[] = [
  {
    externalId: "fallback-track-1",
    source: "mock",
    type: "MUSIC",
    title: "Neon Drift",
    description: "Psychedelic groove with jazz textures.",
    url: "https://example.com/music/neon-drift",
    imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f",
    metadata: { genres: ["psychedelic", "jazz-fusion"], artist: "Signal Bloom" },
    popularityScore: 72
  },
  {
    externalId: "fallback-film-1",
    source: "mock",
    type: "FILM",
    title: "Midnight Atlas",
    description: "A dreamlike road movie for fans of textured world-building.",
    url: "https://example.com/film/midnight-atlas",
    imageUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba",
    metadata: { genres: ["drama", "sci-fi"], runtime: 112 },
    popularityScore: 66
  },
  {
    externalId: "fallback-podcast-1",
    source: "mock",
    type: "PODCAST",
    title: "Future Frequencies",
    description: "Interviews at the edge of culture and technology.",
    url: "https://example.com/podcast/future-frequencies",
    imageUrl: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618",
    metadata: { categories: ["technology", "culture"] },
    popularityScore: 58
  }
];

const fetchSpotify = async (query: string) => {
  if (!env.SPOTIFY_CLIENT_ID || !env.SPOTIFY_CLIENT_SECRET) return [];
  return [
    {
      externalId: `spotify-${query}`,
      source: "spotify",
      type: "MUSIC" as const,
      title: `Spotify discovery for ${query}`,
      description: "Live music data placeholder wired for Spotify credentials.",
      url: `https://open.spotify.com/search/${encodeURIComponent(query)}`,
      metadata: { query, genres: [query] },
      popularityScore: 80
    }
  ];
};

const fetchTmdb = async (query: string) => {
  if (!env.TMDB_API_KEY) return [];
  const { data } = await axios.get("https://api.themoviedb.org/3/search/multi", {
    params: { api_key: env.TMDB_API_KEY, query }
  });
  return (data.results ?? []).slice(0, 5).map((item: any) => ({
      externalId: `tmdb-${item.id}`,
      source: "tmdb",
      type: "FILM" as const,
    title: item.title ?? item.name,
    description: item.overview,
    url: `https://www.themoviedb.org/${item.media_type}/${item.id}`,
    imageUrl: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : undefined,
    metadata: item,
    popularityScore: item.popularity ?? 0,
    publishedAt: item.release_date ? new Date(item.release_date) : undefined
  }));
};

const fetchNews = async (query: string) => {
  if (!env.NEWS_API_KEY) return [];
  const { data } = await axios.get("https://newsapi.org/v2/everything", {
    params: { apiKey: env.NEWS_API_KEY, q: query, pageSize: 5, sortBy: "popularity" }
  });
  return (data.articles ?? []).map((item: any, index: number) => ({
      externalId: `news-${index}-${item.url}`,
      source: "newsapi",
      type: "NEWS" as const,
    title: item.title,
    description: item.description,
    url: item.url,
    imageUrl: item.urlToImage ?? undefined,
    metadata: item,
    popularityScore: 55,
    publishedAt: item.publishedAt ? new Date(item.publishedAt) : undefined
  }));
};

const fetchYoutube = async (query: string) => {
  if (!env.YOUTUBE_API_KEY) return [];
  return [
    {
      externalId: `youtube-${query}`,
      source: "youtube",
      type: "VIDEO" as const,
      title: `YouTube picks for ${query}`,
      description: "Live YouTube integration entry point.",
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
      metadata: { query },
      popularityScore: 63
    }
  ];
};

const fetchPodcasts = async (query: string) => {
  if (!env.LISTEN_NOTES_API_KEY) return [];
  const { data } = await axios.get("https://listen-api.listennotes.com/api/v2/search", {
    params: { q: query, type: "podcast", offset: 0, len_min: 10 },
    headers: { "X-ListenAPI-Key": env.LISTEN_NOTES_API_KEY }
  });
  return (data.results ?? []).slice(0, 5).map((item: any) => ({
      externalId: `podcast-${item.id}`,
      source: "listennotes",
      type: "PODCAST" as const,
    title: item.title_original,
    description: item.description_original,
    url: item.website ?? item.listennotes_url,
    imageUrl: item.image,
    metadata: item,
    popularityScore: item.total_episodes ?? 0
  }));
};

export const fetchUnifiedDomainResults = async (query: string) => {
  const cacheKey = `search:${query}`;
  const cached = await getCached<DomainItem[]>(cacheKey);
  if (cached) return cached;

  const settled = await Promise.allSettled([
    fetchSpotify(query),
    fetchTmdb(query),
    fetchNews(query),
    fetchYoutube(query),
    fetchPodcasts(query)
  ]);

  const items = settled.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
  const unified = items.length ? items : fallbackItems;
  await setCached(cacheKey, unified, 600);
  return unified;
};

export const upsertContentItems = async (items: DomainItem[]) => {
  const saved = await Promise.all(
    items.map((item) =>
      prisma.item.upsert({
        where: {
          externalId_source: {
            externalId: item.externalId,
            source: item.source
          }
        },
        update: {
          title: item.title,
          type: item.type,
          description: item.description,
          url: item.url,
          imageUrl: item.imageUrl,
          metadata: item.metadata,
          popularityScore: item.popularityScore ?? 0,
          publishedAt: item.publishedAt
        },
        create: {
          externalId: item.externalId,
          source: item.source,
          type: item.type,
          title: item.title,
          description: item.description,
          url: item.url,
          imageUrl: item.imageUrl,
          metadata: item.metadata,
          popularityScore: item.popularityScore ?? 0,
          publishedAt: item.publishedAt
        }
      })
    )
  );

  return saved;
};
