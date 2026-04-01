FROM node:20-alpine AS base
WORKDIR /app

FROM base AS backend-deps
WORKDIR /app/nexus/backend
COPY nexus/backend/package*.json ./
RUN npm install

FROM base AS frontend-deps
WORKDIR /app/nexus/frontend
COPY nexus/frontend/package*.json ./
RUN npm install

FROM backend-deps AS backend
WORKDIR /app
COPY nexus/backend ./nexus/backend
WORKDIR /app/nexus/backend
RUN npx prisma generate
EXPOSE 4000

FROM frontend-deps AS frontend
WORKDIR /app
COPY nexus/frontend ./nexus/frontend
WORKDIR /app/nexus/frontend
EXPOSE 5173

FROM base AS production
WORKDIR /app
COPY --from=backend /app/nexus/backend ./nexus/backend
COPY --from=frontend /app/nexus/frontend ./nexus/frontend
