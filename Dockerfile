# Servidor del juego (chat en vivo, salas y cuentas). Sin dependencias.
FROM node:20-alpine
WORKDIR /app

# Solo lo necesario para servir el juego y la API
COPY package.json ./
COPY serve.mjs ./
COPY index.html version.json ./
COPY styles ./styles
COPY src ./src
COPY dist ./dist

# Las cuentas se guardan aquí: monta un volumen para no perderlas
ENV DATA_DIR=/data PORT=8080 HOST=0.0.0.0
RUN mkdir -p /data
VOLUME ["/data"]

EXPOSE 8080
CMD ["node", "serve.mjs", "8080"]
