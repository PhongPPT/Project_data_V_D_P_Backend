FROM node:22-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY scripts ./scripts
COPY docs ./docs

ENV NODE_ENV=production
EXPOSE 3005
CMD ["npm", "start"]
