FROM node:22-alpine
WORKDIR /app
# server.js reads starter content from ../src/data/seed, so keep this layout
COPY backend/ ./backend/
COPY src/data/seed/ ./src/data/seed/
ENV PORT=4000 DATA_DIR=/data
VOLUME /data
EXPOSE 4000
USER node
WORKDIR /app/backend
CMD ["node", "server.js"]
