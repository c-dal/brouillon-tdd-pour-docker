
# DEVELOPMENT
FROM node:22-alpine AS development

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]


# BUILD PRODUCTION
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

ARG VITE_API_URL

ENV VITE_API_URL=$VITE_API_URL

COPY . .

RUN npm run build


# PRODUCTION
FROM nginx:alpine AS production

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
