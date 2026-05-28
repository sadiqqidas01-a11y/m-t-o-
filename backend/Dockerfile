# ============================================
# Stage 1: Dependencies
# ============================================
FROM node:20-alpine AS deps

WORKDIR /app

# Copy dependency files only (for better caching)
COPY backend/package*.json ./backend/

# Install production dependencies only
RUN cd backend && npm ci --only=production && npm cache clean --force

# ============================================
# Stage 2: Production
# ============================================
FROM node:20-alpine AS production

WORKDIR /app

# Create non-root user for security
RUN addgroup -g 1001 appgroup && \
    adduser -u 1001 -G appgroup -s /bin/sh -D appuser

# Copy production dependencies from builder
COPY --from=deps /app/backend/node_modules ./backend/node_modules

# Copy application code
COPY backend/src/ ./backend/src/

# Copy package.json for metadata
COPY backend/package.json ./backend/

# Copy frontend code
COPY frontend/ ./frontend/

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Switch to non-root user
USER appuser

# Expose application port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget -q --spider http://localhost:3000/api/health || exit 1

# Start the application
CMD ["node", "backend/src/server.js"]
