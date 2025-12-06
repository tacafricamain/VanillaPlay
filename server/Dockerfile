FROM node:18-alpine

WORKDIR /usr/src/app

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci --only=production

# Copy source
COPY . .

ENV NODE_ENV=production

# Prefer the PORT env var set by the host
EXPOSE 4000

CMD ["node", "index.js"]
