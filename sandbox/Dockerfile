FROM examshield-backend:latest

# Strip backend source code and node_modules completely — sandbox has ZERO app code or secrets
USER root
RUN rm -rf /app && mkdir -p /sandbox /app

WORKDIR /sandbox
COPY server.js ./server.js
RUN chmod 0444 /sandbox/server.js

ENV NODE_ENV=production
ENV PORT=6000
EXPOSE 6000

HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:6000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "--max-old-space-size=96", "/sandbox/server.js"]
