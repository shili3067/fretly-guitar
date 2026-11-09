# 可选：Docker 部署。基础镜像来源可换：docker compose build --build-arg REGISTRY=<镜像站前缀>/
ARG REGISTRY=
FROM ${REGISTRY}node:22-alpine AS web
ARG NPM_REGISTRY=https://registry.npmjs.org
WORKDIR /app
ENV COREPACK_NPM_REGISTRY=${NPM_REGISTRY}
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --registry=${NPM_REGISTRY}
COPY index.html vite.config.js ./
COPY public public
COPY assets assets
COPY src src
RUN pnpm build

FROM ${REGISTRY}node:22-alpine
WORKDIR /srv
COPY server server
COPY --from=web /app/dist dist
ENV FRETLY_DATA=/data FRETLY_DIST=/srv/dist
EXPOSE 8000 8443
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8000/api/health || exit 1
CMD ["node", "server/index.mjs"]
