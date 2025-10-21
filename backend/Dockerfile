# syntax=docker/dockerfile:1
FROM node:20-alpine AS base
WORKDIR /app
ENV NODE_ENV=production

FROM base AS deps
RUN corepack enable
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install --frozen-lockfile || pnpm install

FROM base AS build
RUN corepack enable
COPY package.json pnpm-lock.yaml* tsconfig.json .eslintrc.cjs .prettierrc.json ./
COPY prisma ./prisma
RUN pnpm install --frozen-lockfile || pnpm install
COPY src ./src
RUN pnpm prisma:generate
RUN pnpm build

FROM base AS runner
RUN corepack enable
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY package.json ./
ENV PORT=3000
EXPOSE 3000
CMD ["node", "dist/server.js"]


