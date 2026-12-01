FROM node:20-alpine
WORKDIR /app
COPY package.json server.js index.html styles.css app.js advanced.js ./
RUN mkdir -p /data
EXPOSE 3000
CMD ["node", "server.js"]
