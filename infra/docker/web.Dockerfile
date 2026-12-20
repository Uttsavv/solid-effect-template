# syntax=docker/dockerfile:1.7
ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-alpine AS build
RUN corepack enable
WORKDIR /repo
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json .npmrc ./
COPY packages/tsconfig/package.json packages/tsconfig/
COPY packages/contract/package.json packages/contract/
COPY packages/ui/package.json packages/ui/
COPY apps/web/package.json apps/web/
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --filter @app/web... --ignore-scripts
COPY packages packages
COPY apps/web apps/web
ARG VITE_APP_NAME=App
ARG VITE_ANALYTICS=none
ENV VITE_APP_NAME=${VITE_APP_NAME} VITE_ANALYTICS=${VITE_ANALYTICS} NODE_ENV=production
RUN pnpm --filter @app/web build \
  && find apps/web/dist/client -name '*.map' -delete

FROM node:${NODE_VERSION}-alpine AS runtime
RUN apk upgrade --no-cache \
  && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
    /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack
ENV NODE_ENV=production PORT=3001 HOST=0.0.0.0
WORKDIR /app
COPY --from=build --chown=node:node /repo/apps/web/dist ./dist
COPY --from=build --chown=node:node /repo/apps/web/server.mjs ./server.mjs
USER node
EXPOSE 3001
HEALTHCHECK --interval=10s --timeout=3s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3001/healthz >/dev/null || exit 1
CMD ["node", "--enable-source-maps", "server.mjs"]
