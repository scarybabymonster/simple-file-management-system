# Stage 1: build the Vue frontend
FROM node:22-slim AS client
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# Stage 2: install server dependencies
FROM node:22-slim AS server
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev

# Stage 3: small runtime image
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    DB_PATH=/app/data/notes.db
COPY --from=server /app/node_modules ./node_modules
COPY package*.json ./
COPY server/ ./server/
COPY --from=client /app/client/dist ./client/dist
VOLUME ["/app/data"]
EXPOSE 3000
CMD ["node", "server/index.js"]
