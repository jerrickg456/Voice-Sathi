# ---------- build ----------
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm test && npm run build

# ---------- run ----------
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000 \
    DATA_DIR=/app/data
# eSpeak NG: free offline voice for all 7 languages, used when a browser has no voice of its own.
# "|| echo" keeps the build working even if the package mirror is unreachable; the app then shows text only.
RUN apk add --no-cache espeak-ng || echo "espeak-ng not installed - text-only fallback"
COPY package.json package-lock.json ./
# the server bundle imports vite helpers at load time, so keep the full node_modules
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
RUN mkdir -p /app/data && chown -R node:node /app/data
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s CMD wget -qO- "http://127.0.0.1:${PORT}/api/health" || exit 1
CMD ["node", "dist/index.js"]
