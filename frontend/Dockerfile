FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM alpine:3.22
COPY --from=build /app/dist /dist
# Refresh the shared volume on each release, including when it already exists.
CMD ["sh", "-ec", "rm -rf /site/assets && cp -a /dist/. /site/"]
