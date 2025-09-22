FROM node:20-slim AS base

# INSTALACION
RUN apt-get update && apt-get install -y \
    curl \
    dumb-init \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /usr/src/app
COPY package*.json ./

# PROCESO 1
FROM base AS development
RUN npm ci
COPY . .
RUN groupadd -r nodejs && useradd -r -g nodejs nodejs
RUN chown -R nodejs:nodejs /usr/src/app
USER nodejs
EXPOSE 3000
CMD ["npm", "run", "start:dev"]

# PROCESO 2
FROM base AS build
RUN npm ci
COPY . .
RUN npm run build

# PROCESO 3
FROM node:20-slim AS production
RUN apt-get update && apt-get install -y dumb-init curl && rm -rf /var/lib/apt/lists/*
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force
COPY --from=build /usr/src/app/dist ./dist
RUN groupadd -r nodejs && useradd -r -g nodejs nodejs
RUN chown -R nodejs:nodejs /usr/src/app
USER nodejs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1
CMD ["dumb-init", "node", "dist/main.js"]