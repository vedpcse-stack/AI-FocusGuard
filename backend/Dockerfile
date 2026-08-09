FROM node:18-alpine

WORKDIR /app

# Copy package configuration
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Copy remaining code
COPY . .

# Expose the API port
EXPOSE 5000

# Set environment
ENV PORT=5000
ENV NODE_ENV=production

# Start the Express server
CMD ["node", "server.js"]
