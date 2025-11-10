# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the app
RUN npm run build

# Runtime stage
FROM node:18-alpine

WORKDIR /app

# Copy built dist folder from builder
COPY --from=builder /app/dist ./dist

# Install simple HTTP server to serve the app
RUN npm install -g serve

# Expose port (Cloud Run uses 8080)
EXPOSE 8080

# Set environment to production
ENV NODE_ENV=production

# Start the server
CMD ["serve", "-s", "dist", "-l", "8080"]
