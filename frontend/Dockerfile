FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./

# Exact versions from the lock file; no install scripts run (only fsevents, macOS-only, has one).
RUN npm ci --ignore-scripts

COPY . .

RUN npm run build

FROM node:22-alpine

WORKDIR /app

# Pinned, and without install scripts: the static server is the only package of this image.
RUN npm install --global --ignore-scripts serve@14.2.8

COPY --from=builder --chown=node:node /app/dist ./dist

# The image's unprivileged user: the server only reads ./dist and listens on a port above 1024.
USER node

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]