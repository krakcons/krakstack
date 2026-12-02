FROM oven/bun:latest

WORKDIR /app

# Env
ARG VITE_SITE_URL

ENV VITE_SITE_URL=$VITE_SITE_URL

# Install workspace dependencies without running the root prepare script before
# its source files are available.
COPY package.json bun.lock ./
COPY packages/assets/package.json ./packages/assets/package.json
COPY packages/effect-ui-adapter/package.json ./packages/effect-ui-adapter/package.json
COPY packages/notifications/package.json ./packages/notifications/package.json
COPY packages/notifications-admin/package.json ./packages/notifications-admin/package.json
COPY packages/registry/package.json ./packages/registry/package.json
RUN bun install --frozen-lockfile --ignore-scripts

COPY . .
RUN bun run prepare
RUN bun run build

EXPOSE 3000

CMD ["bun", "run", "start"]
