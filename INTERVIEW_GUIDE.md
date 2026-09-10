# Nexus: Technical Interview Guide & System Architecture

This guide equips you to present **Nexus** confidently in software engineering, full-stack, and machine learning/recommendation system interviews.

---

## 1. Executive Summary & The Problem

### 💡 The 30-Second Pitch
> *"Traditional recommendation systems are trapped in platform silos—Spotify only understands your music, Netflix only understands your movies, and YouTube only understands your video habits. **Nexus** is a unified discovery platform that bridges content across **Music, Film, Podcasts, News, and Video** into a single cohesive interface. It uses a **Hybrid Recommendation Engine** combining TF-IDF content similarity, an interaction matrix, and a 6-dimensional psychological Taste Vector to deliver cross-domain recommendations with explainable AI rationale."*

### The Problem It Solves
- **Fragmented Context**: Users have diverse cultural tastes that disconnected platforms cannot reconcile.
- **The Filter Bubble**: Hyper-specialized single-domain algorithms trap users in repetitive loops.
- **The Black-Box Problem**: Users rarely know *why* something is recommended across formats.

---

## 2. System Architecture

```text
[ React 19 + TypeScript + Tailwind CSS ]
                   │
                   ▼ (REST / WebSockets)
       [ Node.js + Express 4.21 ]
        ├── Rate Limiting & Auth (JWT / Guest Demo)
        ├── Hybrid Recommendation Service
        └── AI Explanation Engine (OpenAI / Anthropic)
             │                 │                 │
             ▼                 ▼                 ▼
     [ Redis Cache ]   [ PostgreSQL / Prisma ]  [ External Provider Adapters ]
     (Sub-ms lookups)  (Relational graph &      ├── Spotify (Music)
                        User taste vectors)     ├── TMDB (Films)
                                                ├── Listen Notes (Podcasts)
                                                ├── NewsAPI (News)
                                                └── YouTube (Video)
```

---

## 3. The Recommendation Engine Deep Dive

When interviewers ask: *"How does the recommendation algorithm work?"*, break it down into these four components:

### 1. The Hybrid Scoring Formula
Each candidate item $i$ receives a composite score:
$$\text{Score}(i) = 0.40 \cdot \text{Collab} + 0.25 \cdot \text{Content} + 0.20 \cdot \text{Pop} + 0.15 \cdot \text{TasteBias} + \text{Penalty}$$

- **$\text{Collab}$ (Collaborative Interaction Matrix)**:
  - $\text{LIKE} = +1.0$
  - $\text{SAVE} = +1.0$
  - $\text{VIEW} = +0.2$
  - $\text{SKIP} = -0.7$
  - $\text{DISLIKE} = -1.0$
- **$\text{Content}$ (TF-IDF Cross-Domain Vectorization)**:
  - Computes term-frequency inverse document frequency over title, description, and metadata tags across domains.
  - Allows an atmospheric movie (e.g., *Blade Runner 2049*) to match electronic ambient music (e.g., *Floating Points*) through shared semantic tokens (*cyberpunk, modular synths, reflective*).
- **$\text{Pop}$ (Popularity Score)**:
  - Normalized 0–1 score from external providers to prevent low-quality obscurity.
- **$\text{TasteBias}$ (Dynamic Taste Vector Adjustment)**:
  - Six orthogonal dimensions: **Novelty, Depth, Energy, Introspection, Mainstream, Experimentation**.
  - High experimentation promotes lower-popularity gems; high introspection boosts reflective media.

### 2. Cold-Start Strategy
- **Onboarding Sliders**: Users define their initial Taste DNA (0–100%) on first launch.
- **Sensible Defaults**: Pre-configured baseline vector centered at balanced curiosity.
- **Curated Multi-Domain Seed Catalog**: Pre-populated database with 20+ interconnected items across all 5 domains.

### 3. Cross-Domain Bridges (The Innovation)
Instead of recommending items in isolation, Nexus links formats:
> *"Interactions with 'Blade Runner 2049' (Film) prompted Nexus to surface ambient synth albums (Music) and modular sound synthesis podcasts (Podcasts)."*

---

## 4. Live Demo Walkthrough (Step-by-Step Script)

When asked to demonstrate the project live, follow this 4-step narrative:

### Step 1: Show Unified Multi-Domain Aggregation
1. Open the Dashboard at `http://localhost:5173`.
2. Point out that the feed seamlessly mixes **Music, Film, Podcasts, News, and Videos**.
3. Click the **Domain Filter Pills** (`✨ All`, `🎵 Music`, `🎬 Films`, `🎙️ Podcasts`, `📰 News`, `🎥 Videos`) to show instant, fluid filtering.

### Step 2: Demonstrate Real-Time Feedback Loop
1. Click **👍 (Like)** on a film card (e.g., *Perfect Days*).
2. Show the toast notification: *"👍 Recommendation weights updated!"*.
3. Explain: *"In the backend, this incremented the user's Depth and Introspection vector scores and added a positive interaction weight to the collaborative matrix."*
4. Click **Save** on a card, or drag the card into the **Save Dock** on the right.

### Step 3: Highlight the Taste DNA Radar & Evolution Timeline
1. Direct attention to the right sidebar:
   - **Taste Radar**: Visual representation of the user's 6D Taste Vector using Recharts.
   - **Taste Evolution**: Timeline showing how curiosity and depth have evolved over weeks.
2. Navigate to the **Onboarding** page (`/onboarding`), tweak the sliders, and click **Save taste profile**.

### Step 4: Showcase the AI Taste Concierge
1. Ask the AI Guide: *"Find me music that feels like Interstellar but with electronic elements."*
2. Point out how Nexus explains *why* the cross-domain link was forged.

---

## 5. Top 10 Technical Interview Questions & Model Answers

### Q1: Why did you choose a Hybrid model instead of pure Collaborative Filtering?
> **Answer**: *"Pure collaborative filtering suffers heavily from cold-start problems and domain isolation—if users rarely interact with news articles and songs in the same session, collaborative matrix sparsity is very high. Content-based TF-IDF overcomes this sparsity by linking shared attributes (genres, themes, mood keywords), while the interaction matrix ensures real user engagement still drives personalized ranking."*

### Q2: How do you handle external API rate limits and failures?
> **Answer**: *"We implemented a multi-tiered resilience strategy. First, an in-memory/Redis caching layer caches query results with a 10-minute TTL to reduce outbound API calls. Second, external requests run through `Promise.allSettled()`, ensuring that if TMDB or Spotify is down or rate-limited, the other services continue unaffected. Third, if API keys are absent, Nexus automatically degrades gracefully to our pre-seeded local catalog."*

### Q3: How is user taste represented mathematically?
> **Answer**: *"As a 6-dimensional continuous vector: `[novelty, depth, energy, introspection, mainstream, experimentation]` bounded between 0.0 and 1.0. When a user likes or saves an item, a gradient update $\Delta$ adjusts relevant dimensions (e.g., liking niche content increases experimentation and decreases mainstream bias)."*

### Q4: Why PostgreSQL with Prisma ORM?
> **Answer**: *"Nexus relies on complex relational graph queries: Users have Many-to-Many relationships with Items through `UserItemInteraction` and `SavedItem`, alongside temporal relations like `TasteSignal` logs and follow graphs. PostgreSQL provides ACID compliance, strong indexing on `[userId, createdAt]` and `[type, popularityScore]`, while Prisma gives type-safe end-to-end schemas."*

### Q5: What would you improve if given another month?
> **Answer**:
> 1. *"Replace TF-IDF with vector embeddings (e.g., `text-embedding-3-small`) stored in `pgvector` for deep semantic similarity."*
> 2. *"Introduce a graph neural network (GNN) to explicitly model cross-domain node embeddings."*
> 3. *"Add Spotify OAuth playback integration for in-app listening previews."*

---

## 6. Commands Reference

```bash
# Start Docker services (Postgres + Redis)
docker compose up postgres redis -d

# Backend (Terminal 1)
cd backend
npm run dev

# Frontend (Terminal 2)
cd frontend
npm run dev

# Run Database Seed
cd backend
npx prisma db seed
```
