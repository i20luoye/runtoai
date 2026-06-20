# Stage 1: Base
FROM node:22-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable pnpm

# Stage 2: Builder
FROM base AS builder
WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/types/package.json ./packages/types/
RUN pnpm install --frozen-lockfile

COPY . .
RUN rm -rf apps/api/dist apps/api/tsconfig.build.tsbuildinfo
RUN pnpm --filter api prisma generate
RUN pnpm --filter api build
RUN pnpm -C apps/api exec tsc prisma.config.ts --module NodeNext --target es2022 --moduleResolution NodeNext --esModuleInterop
RUN pnpm -C apps/api exec tsc prisma/init-super-admin.ts --module NodeNext --target es2022 --moduleResolution NodeNext --esModuleInterop

# Stage 3: Runner
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nestjs

# Install production dependencies
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/types/package.json ./packages/types/
RUN pnpm install --prod --frozen-lockfile

# Copy build artifacts and prisma schema
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma
COPY --from=builder /app/apps/api/prisma.config.js ./apps/api/prisma.config.js

# Generate Prisma client for production dependencies
RUN pnpm --filter api prisma generate

USER nestjs
EXPOSE 3001
ENV PORT=3001
CMD ["pnpm", "--filter", "api", "start:prod"]
