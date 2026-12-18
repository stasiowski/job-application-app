FROM node:24-slim AS frontend-build
WORKDIR /app/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend ./ 
RUN npm run build


FROM node:24-slim 
ENV NODE_ENV=production
WORKDIR /app

COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev 

COPY backend/ ./
COPY --from=frontend-build /app/frontend/dist ./dist 

USER node
EXPOSE 3001
CMD ["node", "index.js"]

