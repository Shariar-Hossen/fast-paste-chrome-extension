FROM node:18-alpine

WORKDIR /app

# Install build deps for better-sqlite3
RUN apk add --no-cache python3 make g++ \
  && npm i -g npm@9

# copy package.json and package-lock if present
COPY package.json package-lock.json* ./

RUN npm install --production

# Copy app files
COPY . .

# Seed DB if not present
RUN node db_init.js || true

EXPOSE 4000

CMD ["node", "server.js"]
