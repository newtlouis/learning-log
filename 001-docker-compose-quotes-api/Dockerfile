# syntax=docker/dockerfile:1

# Shared base: only the manifest files, so the `npm ci` layers below stay
# cached until package.json or package-lock.json change.
FROM node:22-alpine AS base
WORKDIR /app
COPY package.json package-lock.json ./

# Test image: every dependency (dev included) plus the tests.
FROM base AS test
RUN npm ci
COPY src ./src
COPY test ./test
CMD ["node", "--test"]

# Runtime image: production dependencies and source code only, no tests,
# not running as root.
FROM base AS runtime
ENV NODE_ENV=production
RUN npm ci --omit=dev && npm cache clean --force
COPY src ./src
USER node
EXPOSE 3000
# Exec form: node is PID 1 and receives SIGTERM directly (no shell in between).
CMD ["node", "src/server.js"]
