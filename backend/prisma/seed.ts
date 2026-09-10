console.log("Seed script placeholder. Add curated starter content or demo users here.");
import { PrismaClient, Domain, InteractionType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting Nexus database seeding...");

  // 1. Seed Guest Demo User
  const guestUser = await prisma.user.upsert({
    where: { id: "guest-demo-user" },
    update: {},
    create: {
      id: "guest-demo-user",
      email: "guest@nexus.local",
      name: "Guest Explorer",
      tasteVector: {
        novelty: 0.75,
        depth: 0.68,
        energy: 0.55,
        introspection: 0.82,
        mainstream: 0.35,
        experimentation: 0.78
      },
      tasteBadges: ["Cross-Domain Pioneer", "Atmospheric Explorer", "Curious Listener"]
    }
  });
  console.log(`👤 Seeded user: ${guestUser.name} (${guestUser.id})`);

  // 2. Curated Items across Domains
  const seedItems = [
    // MUSIC
    {
      externalId: "spotify-seed-1",
      source: "spotify",
      type: Domain.MUSIC,
      title: "Khruangbin - A La Sala",
      description: "Warm psychedelic grooves with patient rhythm work, tactile basslines, and late-night warmth.",
      url: "https://open.spotify.com/",
      imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80",
      metadata: { genre: "Psychedelic Rock", artist: "Khruangbin", year: 2024 },
      popularityScore: 88
    },
    {
      externalId: "spotify-seed-2",
      source: "spotify",
      type: Domain.MUSIC,
      title: "Floating Points - Cascade",
      description: "Detailed electronic layering for people who like intricate sound design, modular synths, and emotional drift.",
      url: "https://open.spotify.com/",
      imageUrl: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1200&q=80",
      metadata: { genre: "Electronic / IDM", artist: "Floating Points", year: 2024 },
      popularityScore: 82
    },
    {
      externalId: "spotify-seed-3",
      source: "spotify",
      type: Domain.MUSIC,
      title: "BADBADNOTGOOD - Mid Sunset",
      description: "Analog jazz-fusion recorded on tape, blending dusty drum breaks with lush brass arrangements.",
      url: "https://open.spotify.com/",
      imageUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80",
      metadata: { genre: "Jazz Fusion", artist: "BADBADNOTGOOD", year: 2024 },
      popularityScore: 78
    },

    // FILM
    {
      externalId: "tmdb-seed-1",
      source: "tmdb",
      type: Domain.FILM,
      title: "Perfect Days",
      description: "Wim Wenders' reflective masterpiece following a Tokyo public restroom cleaner finding poetry in quiet routine.",
      url: "https://www.themoviedb.org/",
      imageUrl: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1200&q=80",
      metadata: { director: "Wim Wenders", runtime: "124 min", rating: "8.1" },
      popularityScore: 85
    },
    {
      externalId: "tmdb-seed-2",
      source: "tmdb",
      type: Domain.FILM,
      title: "Blade Runner 2049",
      description: "Denis Villeneuve's visually breathtaking neo-noir sci-fi probing the boundaries of soul, memory, and solitude.",
      url: "https://www.themoviedb.org/",
      imageUrl: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=1200&q=80",
      metadata: { director: "Denis Villeneuve", runtime: "164 min", rating: "8.0" },
      popularityScore: 92
    },
    {
      externalId: "tmdb-seed-3",
      source: "tmdb",
      type: Domain.FILM,
      title: "Past Lives",
      description: "Heart-wrenching romantic drama exploring destiny (In-Yun), missed connections, and identity across decades.",
      url: "https://www.themoviedb.org/",
      imageUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1200&q=80",
      metadata: { director: "Celine Song", runtime: "106 min", rating: "7.9" },
      popularityScore: 84
    },

    // PODCAST
    {
      externalId: "listennotes-seed-1",
      source: "listennotes",
      type: Domain.PODCAST,
      title: "Song Exploder",
      description: "Musicians deconstruct their songs track-by-track, revealing the intimate creative stories behind each sound.",
      url: "https://www.listennotes.com/",
      imageUrl: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=1200&q=80",
      metadata: { host: "Hrishikesh Hirway", category: "Music & Design" },
      popularityScore: 87
    },
    {
      externalId: "listennotes-seed-2",
      source: "listennotes",
      type: Domain.PODCAST,
      title: "Dan Carlin's Hardcore History",
      description: "Gripping, dramatic multi-hour historical narratives unpacking humanity's most pivotal crises with visceral intensity.",
      url: "https://www.listennotes.com/",
      imageUrl: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1200&q=80",
      metadata: { host: "Dan Carlin", category: "History" },
      popularityScore: 91
    },

    // NEWS
    {
      externalId: "newsapi-seed-1",
      source: "newsapi",
      type: Domain.NEWS,
      title: "The Architecture of Modern AI Agents",
      description: "How autonomous reasoning models, planning loops, and multi-modal tool use are transforming software engineering.",
      url: "https://newsapi.org/",
      imageUrl: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80",
      metadata: { publisher: "Ars Technica", topic: "AI Systems", readTime: "8 min" },
      popularityScore: 80
    },
    {
      externalId: "newsapi-seed-2",
      source: "newsapi",
      type: Domain.NEWS,
      title: "The Vinyl Renaissance and the Slow-Media Movement",
      description: "Why Gen Z and millennials are embracing analog listening rituals, physical cover art, and mindful album experiences.",
      url: "https://newsapi.org/",
      imageUrl: "https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&w=1200&q=80",
      metadata: { publisher: "The Verge", topic: "Culture", readTime: "6 min" },
      popularityScore: 76
    },

    // VIDEO
    {
      externalId: "youtube-seed-1",
      source: "youtube",
      type: Domain.VIDEO,
      title: "Tokyo Night Walk with Ambient Jazz (4K)",
      description: "Binaural audio walk through Shinjuku and Shimokitazawa back alleys set against analog Rhodes and acoustic bass.",
      url: "https://www.youtube.com/",
      imageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
      metadata: { channel: "Nomadic Sound", duration: "48:12" },
      popularityScore: 89
    },
    {
      externalId: "youtube-seed-2",
      source: "youtube",
      type: Domain.VIDEO,
      title: "Hans Zimmer: Deconstructing the Interstellar Organ",
      description: "Behind the scenes at Temple Church in London recording the four-manual Harrison & Harrison organ for the soundtrack.",
      url: "https://www.youtube.com/",
      imageUrl: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80",
      metadata: { channel: "SoundWorks Collection", duration: "14:20" },
      popularityScore: 86
    }
  ];

  const createdItems = [];
  for (const item of seedItems) {
    const record = await prisma.item.upsert({
      where: {
        externalId_source: {
          externalId: item.externalId,
          source: item.source
        }
      },
      update: {
        title: item.title,
        description: item.description,
        type: item.type,
        url: item.url,
        imageUrl: item.imageUrl,
        metadata: item.metadata,
        popularityScore: item.popularityScore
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
        popularityScore: item.popularityScore
      }
    });
    createdItems.push(record);
  }
  console.log(`📦 Seeded ${createdItems.length} cross-domain items.`);

  // 3. Seed starter interactions for guest-demo-user
  const firstMusic = createdItems.find((i) => i.type === Domain.MUSIC);
  const firstFilm = createdItems.find((i) => i.type === Domain.FILM);
  const firstPodcast = createdItems.find((i) => i.type === Domain.PODCAST);

  if (firstFilm) {
    await prisma.userItemInteraction.create({
      data: {
        userId: guestUser.id,
        itemId: firstFilm.id,
        interactionType: InteractionType.LIKE,
        score: 1.0
      }
    });
  }

  if (firstMusic) {
    await prisma.userItemInteraction.create({
      data: {
        userId: guestUser.id,
        itemId: firstMusic.id,
        interactionType: InteractionType.SAVE,
        score: 1.0
      }
    });
  }

  if (firstPodcast) {
    await prisma.userItemInteraction.create({
      data: {
        userId: guestUser.id,
        itemId: firstPodcast.id,
        interactionType: InteractionType.VIEW,
        score: 0.3
      }
    });
  }

  console.log("✨ Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

