# syntax=docker/dockerfile:1
FROM oven/bun:1.4.4 AS base
WORKDIR /app

FROM base AS manifests
COPY package.json bun.lock bunfig.toml ./
COPY packages/notifications/package.json ./packages/notifications/package.json
COPY packages/registry/package.json ./packages/registry/package.json

# The root prepare script needs source files. The build already compiles both workspaces.
FROM manifests AS production-deps
RUN bun install --frozen-lockfile --production --ignore-scripts

FROM manifests AS build
RUN bun install --frozen-lockfile --ignore-scripts
COPY AGENTS.md .oxlintrc.json index.html tsconfig.json vite.config.ts registry.json ./
COPY packages ./packages
COPY project.inlang ./project.inlang
COPY public ./public
COPY registry ./registry
COPY scripts ./scripts
COPY src ./src
COPY tools ./tools

ARG VITE_SITE_URL
ENV VITE_SITE_URL=$VITE_SITE_URL
# Keep the Go-based TypeScript compiler within smaller Docker VM memory budgets.
RUN GOMEMLIMIT=1400MiB GOGC=50 bun run build

FROM base AS runtime
# Preserve Bun's workspace links and any workspace-local dependencies.
COPY --link --from=production-deps /app/ ./
COPY --link --from=build /app/dist ./dist
COPY server.ts server.shared.ts ./

ARG VITE_SITE_URL
ENV VITE_SITE_URL=$VITE_SITE_URL
ENV PORT=3000
ENV NODE_ENV=production
USER bun
EXPOSE 3000
CMD ["bun", "server.ts"]
