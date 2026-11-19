# Images épinglées par digest : le tag reste lisible, le digest garantit un build reproductible.
FROM oven/bun:1.3.4-alpine@sha256:1d653098bf847813e26adb2435f932b7cfa3c132a7e25dd5216dbb1f67dbd118 AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json bun.lock ./

RUN bun install --frozen-lockfile

# Le build tourne sous Node : le runtime Bun ne sait pas charger les modules serveur de Next 16.4.
FROM node:22-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a AS builder
COPY --from=oven/bun:1.3.4-alpine@sha256:1d653098bf847813e26adb2435f932b7cfa3c132a7e25dd5216dbb1f67dbd118 /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run build

FROM node:22-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME="0.0.0.0"

LABEL org.opencontainers.image.source="https://github.com/slayercode1/portfolio" \
      org.opencontainers.image.description="Portfolio Next.js application"

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 --ingroup nodejs nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Le code reste à root, en lecture seule pour nextjs. Seul .next/cache doit être inscriptible
# (cache d'images de Next) ; en production il est remplacé par un tmpfs (docker-compose.prod.yml).
RUN mkdir -p .next/cache && chown nextjs:nodejs .next/cache

USER nextjs

EXPOSE 3000

# Healthcheck défini dans docker-compose.prod.yml.

CMD ["node", "server.js"]
