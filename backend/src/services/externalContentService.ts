import axios from "axios";
import { prisma } from "../lib/prisma.js";
import { Prisma } from "@prisma/client";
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
  // MUSIC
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
    title: "Khruangbin - A La Sala",
    description: "Warm psychedelic grooves with patient rhythm work, tactile basslines, and late-night warmth.",
    url: "https://open.spotify.com/",
    imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80",
    metadata: { genres: ["psychedelic", "funk", "lo-fi"], artist: "Khruangbin" },
    popularityScore: 88
  },
  {
    externalId: "fallback-track-2",
    source: "mock",
    type: "MUSIC",
    title: "Floating Points - Cascade",
    description: "Detailed electronic layering for people who like intricate sound design, modular synths, and emotional drift.",
    url: "https://open.spotify.com/",
    imageUrl: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1200&q=80",
    metadata: { genres: ["electronic", "idm", "ambient"], artist: "Floating Points" },
    popularityScore: 82
  },
  {
    externalId: "fallback-track-3",
    source: "mock",
    type: "MUSIC",
    title: "BADBADNOTGOOD - Mid Sunset",
    description: "Analog jazz-fusion recorded on tape, blending dusty drum breaks with lush brass arrangements.",
    url: "https://open.spotify.com/",
    imageUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80",
    metadata: { genres: ["jazz-fusion", "neo-soul"], artist: "BADBADNOTGOOD" },
    popularityScore: 78
  },

  // FILM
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
    title: "Perfect Days",
    description: "Wim Wenders' reflective masterpiece following a Tokyo public restroom cleaner finding poetry in quiet routine.",
    url: "https://www.themoviedb.org/",
    imageUrl: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1200&q=80",
    metadata: { genres: ["drama", "contemplative"], director: "Wim Wenders", rating: 8.1 },
    popularityScore: 85
  },
  {
    externalId: "fallback-film-2",
    source: "mock",
    type: "FILM",
    title: "Blade Runner 2049",
    description: "Denis Villeneuve's visually breathtaking neo-noir sci-fi probing the boundaries of soul, memory, and solitude.",
    url: "https://www.themoviedb.org/",
    imageUrl: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=1200&q=80",
    metadata: { genres: ["sci-fi", "neo-noir", "cyberpunk"], director: "Denis Villeneuve", rating: 8.0 },
    popularityScore: 92
  },
  {
    externalId: "fallback-film-3",
    source: "mock",
    type: "FILM",
    title: "Past Lives",
    description: "Heart-wrenching romantic drama exploring destiny (In-Yun), missed connections, and identity across decades.",
    url: "https://www.themoviedb.org/",
    imageUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1200&q=80",
    metadata: { genres: ["drama", "romance"], director: "Celine Song", rating: 7.9 },
    popularityScore: 84
  },

  // PODCAST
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
    title: "Song Exploder",
    description: "Musicians deconstruct their songs track-by-track, revealing the intimate creative stories behind each sound.",
    url: "https://www.listennotes.com/",
    imageUrl: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=1200&q=80",
    metadata: { categories: ["music", "arts", "design"], host: "Hrishikesh Hirway" },
    popularityScore: 87
  },
  {
    externalId: "fallback-podcast-2",
    source: "mock",
    type: "PODCAST",
    title: "Dan Carlin's Hardcore History",
    description: "Gripping, dramatic multi-hour historical narratives unpacking humanity's most pivotal crises with visceral intensity.",
    url: "https://www.listennotes.com/",
    imageUrl: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1200&q=80",
    metadata: { categories: ["history", "storytelling"], host: "Dan Carlin" },
    popularityScore: 91
  },

  // NEWS
  {
    externalId: "fallback-news-1",
    source: "mock",
    type: "NEWS",
    title: "The Architecture of Modern AI Agents",
    description: "How autonomous reasoning models, planning loops, and multi-modal tool use are transforming software engineering.",
    url: "https://newsapi.org/",
    imageUrl: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80",
    metadata: { publisher: "Ars Technica", topic: "artificial-intelligence", readTime: "8 min" },
    popularityScore: 80
  },
  {
    externalId: "fallback-news-2",
    source: "mock",
    type: "NEWS",
    title: "The Vinyl Renaissance and the Slow-Media Movement",
    description: "Why Gen Z and millennials are embracing analog listening rituals, physical cover art, and mindful album experiences.",
    url: "https://newsapi.org/",
    imageUrl: "https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&w=1200&q=80",
    metadata: { publisher: "The Verge", topic: "culture", readTime: "6 min" },
    popularityScore: 76
  },

  // VIDEO
  {
    externalId: "fallback-video-1",
    source: "mock",
    type: "VIDEO",
    title: "Tokyo Night Walk with Ambient Jazz (4K)",
    description: "Binaural audio walk through Shinjuku and Shimokitazawa back alleys set against analog Rhodes and acoustic bass.",
    url: "https://www.youtube.com/",
    imageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
    metadata: { channel: "Nomadic Sound", duration: "48:12", resolution: "4K" },
    popularityScore: 89
  },
  {
    externalId: "fallback-video-2",
    source: "mock",
    type: "VIDEO",
    title: "Hans Zimmer: Deconstructing the Interstellar Organ",
    description: "Behind the scenes at Temple Church in London recording the four-manual Harrison & Harrison organ for the soundtrack.",
    url: "https://www.youtube.com/",
    imageUrl: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80",
    metadata: { channel: "SoundWorks Collection", duration: "14:20" },
    popularityScore: 86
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
          metadata: item.metadata as Prisma.InputJsonValue,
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
          metadata: item.metadata as Prisma.InputJsonValue,
          popularityScore: item.popularityScore ?? 0,
          publishedAt: item.publishedAt
        }
      })
    )
  );

  return saved;
};
