# UNTESTED: no recorded check has built or run this image (23 Dec 2026). See docker-compose.yml and docs/DEPLOY.md.
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
# server.js reads starter content from ../src/data/seed, so keep this layout
COPY backend/ ./backend/
COPY src/data/seed/ ./src/data/seed/
# The dashboard's fonts (server.js reads ../assets/fonts)
COPY assets/fonts/ ./assets/fonts/
# "Send a test to this browser" on the dashboard's News and Hukamnama pages (server.js serves it as /admin/alert-sw.js)
COPY public/news-sw.js ./public/
# /tv: the TV app's page with its photosensitivity notice (backend/tvgate.js reads ../tv/app; TV_WEB_DIR to change)
COPY tv/app/ ./tv/app/
# The affirmations program for Windows, offered as a .zip (affirmwindows.js)
COPY desktop/affirmations/ ./desktop/affirmations/
# /data must exist and belong to "node" before VOLUME, or a new named volume is root-owned and the server can't write
RUN mkdir -p /data && chown node:node /data
ENV PORT=4000 DATA_DIR=/data
VOLUME /data
EXPOSE 4000
USER node
WORKDIR /app/backend
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||4000)+'/api/version').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
# server.js falls back to "change-me"; refuse to start without a real password
CMD ["sh", "-c", "if [ -z \"$ADMIN_PASSWORD\" ] || [ \"$ADMIN_PASSWORD\" = change-me ]; then echo 'ADMIN_PASSWORD is required' >&2; exit 1; fi; exec node server.js"]
