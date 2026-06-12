# ---- Build Stage ----
FROM node:22-alpine AS builder

ARG NODE_AUTH_TOKEN

RUN apk add --no-cache python3 make g++

WORKDIR /app

COPY package.json yarn.lock .npmrc ./
RUN echo "//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}" >> .npmrc && \
    yarn install --frozen-lockfile && \
    rm -f .npmrc

COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src ./src

RUN yarn build

# ---- Production Stage ----
FROM node:22-alpine AS production

ARG NODE_AUTH_TOKEN

RUN apk add --no-cache python3 make g++

WORKDIR /app

COPY package.json yarn.lock .npmrc ./
RUN echo "//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}" >> .npmrc && \
    yarn install --frozen-lockfile --production && \
    yarn cache clean && \
    rm -f .npmrc

RUN apk del python3 make g++

COPY --from=builder /app/dist ./dist

RUN mkdir -p /app/data /app/uploads

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

CMD ["node", "dist/main"]
