
# BASE
FROM node:22-alpine AS base

WORKDIR /app

# DEVELOPMENT
FROM base AS development

COPY package*.json ./

RUN npm ci

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]


# TEST
FROM base AS test

COPY package*.json ./

RUN npm ci

COPY . .

CMD ["npm", "test"]


# PRODUCTION
FROM base AS production

ENV NODE_ENV=production

COPY package*.json ./

RUN npm ci --omit=dev

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
