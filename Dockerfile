# The tracked .env contains public browser configuration only.
# It is used in this build stage and is never copied into the production image.
FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile
COPY . .
RUN set -a && . ./.env && set +a \
    && test -n "$VITE_SUPABASE_URL" \
    && test -n "$VITE_SUPABASE_PUBLISHABLE_KEY" \
    && bun run build:coolify

FROM node:24-alpine AS production
WORKDIR /app
# curl lets Coolify's own health check run; the launcher listens on IPv4 and IPv6
# so "localhost" works whichever address it resolves to.
RUN apk add --no-cache curl
ENV NODE_ENV=production PORT=3000 NITRO_PORT=3000
COPY --from=build --chown=node:node /app/.output ./.output
COPY --from=build --chown=node:node /app/scripts/coolify-start.mjs ./scripts/coolify-start.mjs
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "scripts/coolify-start.mjs"]