FROM node:24-alpine AS builder
WORKDIR /usr/src/app
COPY package.json tsconfig.json ./
RUN npm install
COPY src ./src
RUN npm run build

FROM node:24-alpine AS prod
WORKDIR /usr/src/app

ARG GIT_SHA=dev
ENV NODE_ENV=production
ENV GIT_SHA=${GIT_SHA}

COPY package.json ./
RUN npm install --omit=dev --ignore-scripts
COPY --from=builder /usr/src/app/dist ./dist
USER node
CMD ["sh", "-c", "node dist/core/common/db/migrate.js up && exec node dist/main.js"]