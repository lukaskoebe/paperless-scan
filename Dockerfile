FROM node:20-bookworm

# Install SANE and scanner utilities
RUN apt-get update && apt-get install -y \
    sane \
    sane-utils \
    sane-airscan \
    imagemagick \
    pdftk \
    poppler-utils \
    img2pdf \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install pnpm
RUN npm install -g pnpm

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy application files
COPY . .

# Build the application
RUN pnpm build

# Create data directory
RUN mkdir -p /data

# Expose port
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production
ENV DATA_DIR=/data

# Start the application
CMD ["pnpm", "start"]
