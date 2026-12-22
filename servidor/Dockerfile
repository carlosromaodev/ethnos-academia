FROM node:22-alpine
WORKDIR /app
RUN mkdir -p /dados && chown node:node /dados
ENV NODE_ENV=production
COPY package.json ./
COPY src ./src
USER node
EXPOSE 3333
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1:3333/saude || exit 1
CMD ["node", "--disable-warning=ExperimentalWarning", "src/index.js"]
