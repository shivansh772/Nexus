# Nexus

Nexus is a unified recommendation platform that blends music, film, podcasts, news, and videos into one discovery engine. The stack is split into a Node.js + Express + Prisma backend and a React + TypeScript + Tailwind frontend, with Redis caching, PostgreSQL persistence, AI-assisted search/explanations, and deployment scaffolding for local Docker and cloud deployment.

## Included in this scaffold

- Express API with JWT auth, Google sign-in entry point, rate limiting, Redis cache, Sentry bootstrap, health checks, cron workers, and Socket.IO support
- Prisma schema for users, content, interactions, saves, history, follows, sessions, and digest logs
- Recommendation service with collaborative filtering weights, content-based TF-IDF scoring, and hybrid ranking
- External provider adapters for Spotify, TMDB, NewsAPI, YouTube, and Listen Notes with fallback mock data
- AI integration layer for recommendation explanations, natural-language search, and weekly digest generation with OpenAI or Anthropic
- React dashboard with infinite feed loading, debounced search, slider onboarding, theme toggle, AI chat panel, taste radar chart, and PWA configuration
- Deployment assets: `Dockerfile`, `docker-compose.yml`, `.env.example`

## Project structure

```text
nexus/
├── backend/
│   ├── prisma/
│   ├── src/
│   │   ├── controllers/
│   │   ├── lib/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── workers/
├── frontend/
│   ├── public/
│   └── src/
├── docker-compose.yml
├── Dockerfile
└── .env.example
```

## Local development

1. Copy `.env.example` to `.env`.
2. If you only have an OpenAI key, that is enough to run the AI features while the rest of the providers fall back to mock content.
3. Minimum required environment values:

```env
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:5173
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/nexus
REDIS_URL=redis://localhost:6379
JWT_SECRET=replace-with-a-random-secret
OPENAI_API_KEY=your-openai-key
OPENAI_MODEL=gpt-4o-mini
VITE_API_URL=http://localhost:4000/api
VITE_SOCKET_URL=http://localhost:4000
```

4. Start infrastructure with Docker:

```bash
docker compose up postgres redis
```

5. Install backend deps and generate Prisma client:

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

6. In a second shell, run the frontend:

```bash
cd frontend
npm install
npm run dev
```

## Production notes

- Supply real API credentials for external providers and AI services.
- Replace the digest email stub with a provider call to Resend or SendGrid.
- Add secure HTTP-only refresh tokens if you want longer-lived browser sessions.
- Consider moving collaborative filtering to a background training pipeline as interaction data grows.
- Add real streaming transport for AI chat if you want token-level frontend updates.
