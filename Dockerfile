FROM node:20-alpine

# Install basic tools
RUN apk add --no-cache \
    bash \
    git \
    curl \
    nmap \
    nmap-scripts \
    && rm -rf /var/cache/apk/*

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY src ./src

# Build TypeScript
RUN npm run build

# Create results directory
RUN mkdir -p /app/results

# Set environment variables
ENV NODE_ENV=production
ENV LM_STUDIO_ENDPOINT=http://host.docker.internal:1234/v1/chat/completions
ENV LM_STUDIO_API_KEY=lm-studio
ENV LM_STUDIO_MODEL=local-model

# Expose port (if needed for future HTTP server)
EXPOSE 3000

# Run the MCP server
CMD ["node", "dist/index.js"]
