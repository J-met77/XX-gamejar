FROM node:22-alpine
WORKDIR /app
COPY server.cjs ./
COPY web ./web
ENV HOST=0.0.0.0 PORT=8765
EXPOSE 8765
USER node
CMD ["node","server.cjs"]
