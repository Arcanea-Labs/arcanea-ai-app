# Multi-stage build for production-grade Node 20 / pnpm Monorepo
FROM node:20-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable
WORKDIR /app

FROM base AS build
# Install build-essential for native C++ modules
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    git \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy the monorepo source (excludes defined in .dockerignore)
COPY . .

# Install dependencies with frozen lockfile
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

# Build all packages and applications
RUN pnpm run build

# Prune node_modules to production only
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm prune --prod

FROM base AS runner
ENV NODE_ENV=production
# Create non-root user for security
RUN groupadd -g 1001 nodejs && useradd -u 1001 -g nodejs nodeuser
USER nodeuser

# Copy built assets
COPY --from=build --chown=nodeuser:nodejs /app /app

EXPOSE 3001
ENV PORT=3001

CMD ["pnpm", "--dir", "apps/web", "start"]
