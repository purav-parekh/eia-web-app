# Stage 1: build
FROM node:22-alpine AS builder

WORKDIR /app

ARG VITE_EIA_API_KEY
ENV VITE_EIA_API_KEY=$VITE_EIA_API_KEY

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Stage 2: serve
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
