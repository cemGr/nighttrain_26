# Werkzeuge für Audio und Inhalte: ffmpeg/ffprobe, lftp, Node (tsx) – alles in einem Image.
FROM node:24-bookworm-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg lftp openssh-client apache2-utils ca-certificates \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
USER node
