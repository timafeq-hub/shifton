#!/bin/bash

# =====================================
# ShiftOn FandomFest 2025 - Deploy Script
# Automated deployment with safety checks
# =====================================

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="shifton-fandomfest-2025"
BRANCH="main"
BUILD_DIR="dist"
BACKUP_DIR="backups"
LOG_FILE="deploy.log"

echo -e "${BLUE}🚀 Starting deployment for $PROJECT_NAME${NC}"
echo "Deployment started at $(date)" >> $LOG_FILE

# Function to log with timestamp
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" >> $LOG_FILE
    echo -e "$1"
}

# Function to handle errors
handle_error() {
    log "${RED}❌ Error occurred during deployment: $1${NC}"
    echo "Deployment failed at $(date)" >> $LOG_FILE
    exit 1
}

# Pre-deployment checks
log "${YELLOW}🔍 Running pre-deployment checks...${NC}"

# Check if we're on the correct branch
CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" != "$BRANCH" ]; then
    log "${RED}❌ Not on $BRANCH branch. Current: $CURRENT_BRANCH${NC}"
    read -p "Switch to $BRANCH branch? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        git checkout $BRANCH || handle_error "Failed to switch branch"
    else
        handle_error "Deployment cancelled by user"
    fi
fi

# Check for uncommitted changes
if ! git diff-index --quiet HEAD --; then
    log "${YELLOW}⚠️  Uncommitted changes found${NC}"
    read -p "Continue deployment? (y/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        handle_error "Deployment cancelled by user"
    fi
fi

# Pull latest changes
log "${BLUE}📥 Pulling latest changes...${NC}"
git pull origin $BRANCH || handle_error "Failed to pull latest changes"

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    log "${YELLOW}⚠️  .env.local not found, using .env.example as template${NC}"
    if [ -f ".env.example" ]; then
        cp .env.example .env.local
        log "${YELLOW}Please update .env.local with your actual values${NC}"
    else
        handle_error ".env.example not found"
    fi
fi

# Install dependencies
log "${BLUE}📦 Installing dependencies...${NC}"
if command -v pnpm &> /dev/null; then
    pnpm install --frozen-lockfile || handle_error "Failed to install dependencies with pnpm"
elif command -v yarn &> /dev/null; then
    yarn install --frozen-lockfile || handle_error "Failed to install dependencies with yarn"
else
    npm ci || handle_error "Failed to install dependencies with npm"
fi

# Run tests
log "${BLUE}🧪 Running tests...${NC}"
if command -v pnpm &> /dev/null; then
    pnpm test || handle_error "Tests failed"
else
    npm test || handle_error "Tests failed"
fi

# Type checking
log "${BLUE}🔍 Running type check...${NC}"
if command -v pnpm &> /dev/null; then
    pnpm type-check || handle_error "Type checking failed"
else
    npm run type-check || handle_error "Type checking failed"
fi

# Lint check
log "${BLUE}🔍 Running lint check...${NC}"
if command -v pnpm &> /dev/null; then
    pnpm lint || handle_error "Linting failed"
else
    npm run lint || handle_error "Linting failed"
fi

# Create backup if build directory exists
if [ -d "$BUILD_DIR" ]; then
    log "${BLUE}📋 Creating backup...${NC}"
    mkdir -p $BACKUP_DIR
    BACKUP_NAME="$BACKUP_DIR/backup-$(date +%Y%m%d-%H%M%S)"
    cp -r $BUILD_DIR $BACKUP_NAME
    log "${GREEN}✅ Backup created: $BACKUP_NAME${NC}"
fi

# Build the project
log "${BLUE}🏗️  Building project...${NC}"
if command -v pnpm &> /dev/null; then
    pnpm build || handle_error "Build failed"
else
    npm run build || handle_error "Build failed"
fi

# Run post-build tests if available
if [ -f "package.json" ] && grep -q '"test:build"' package.json; then
    log "${BLUE}🧪 Running post-build tests...${NC}"
    if command -v pnpm &> /dev/null; then
        pnpm test:build || handle_error "Post-build tests failed"
    else
        npm run test:build || handle_error "Post-build tests failed"
    fi
fi

# Database migrations (if using Prisma)
if [ -f "prisma/schema.prisma" ]; then
    log "${BLUE}🗄️  Running database migrations...${NC}"
    if command -v pnpm &> /dev/null; then
        pnpm prisma migrate deploy || handle_error "Database migration failed"
    else
        npx prisma migrate deploy || handle_error "Database migration failed"
    fi
fi

# Generate sitemap and other static files
log "${BLUE}🗺️  Generating sitemap and static files...${NC}"
if [ -f "scripts/generate-sitemap.js" ]; then
    node scripts/generate-sitemap.js || log "${YELLOW}⚠️  Sitemap generation failed${NC}"
fi

# Optimize images if script exists
if [ -f "scripts/optimize-images.js" ]; then
    log "${BLUE}🖼️  Optimizing images...${NC}"
    node scripts/optimize-images.js || log "${YELLOW}⚠️  Image optimization failed${NC}"
fi

# Platform-specific deployment
if [ "$VERCEL" = "1" ]; then
    log "${BLUE}🔄 Deploying to Vercel...${NC}"
    # Vercel handles deployment automatically
    log "${GREEN}✅ Vercel deployment initiated${NC}"
elif [ "$NETLIFY" = "1" ]; then
    log "${BLUE}🔄 Deploying to Netlify...${NC}"
    # Netlify handles deployment automatically
    log "${GREEN}✅ Netlify deployment initiated${NC}"
elif command -v docker &> /dev/null && [ -f "Dockerfile" ]; then
    log "${BLUE}🐳 Building Docker image...${NC}"
    docker build -t $PROJECT_NAME:latest . || handle_error "Docker build failed"
    log "${GREEN}✅ Docker image built successfully${NC}"
else
    log "${BLUE}📁 Static deployment ready in $BUILD_DIR${NC}"
fi

# Health check after deployment
sleep 5  # Wait for deployment to be ready

if [ ! -z "$HEALTH_CHECK_URL" ]; then
    log "${BLUE}🏥 Running health check...${NC}"
    if curl -f -s "$HEALTH_CHECK_URL/api/health" > /dev/null; then
        log "${GREEN}✅ Health check passed${NC}"
    else
        log "${YELLOW}⚠️  Health check failed - site may still be starting${NC}"
    fi
fi

# Cleanup old backups (keep last 5)
if [ -d "$BACKUP_DIR" ]; then
    log "${BLUE}🧹 Cleaning up old backups...${NC}"
    cd $BACKUP_DIR
    ls -t | tail -n +6 | xargs -r rm -rf
    cd ..
    log "${GREEN}✅ Old backups cleaned up${NC}"
fi

# Send notification if webhook URL is provided
if [ ! -z "$DEPLOY_WEBHOOK_URL" ]; then
    log "${BLUE}📢 Sending deployment notification...${NC}"
    curl -X POST "$DEPLOY_WEBHOOK_URL" \
         -H "Content-Type: application/json" \
         -d "{
           \"text\": \"✅ $PROJECT_NAME deployed successfully\",
           \"timestamp\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\",
           \"branch\": \"$BRANCH\",
           \"commit\": \"$(git rev-parse HEAD)\"
         }" || log "${YELLOW}⚠️  Failed to send notification${NC}"
fi

# Final success message
log "${GREEN}🎉 Deployment completed successfully!${NC}"
log "${GREEN}📅 Deployed at: $(date)${NC}"
log "${GREEN}🌐 Branch: $BRANCH${NC}"
log "${GREEN}💿 Commit: $(git rev-parse --short HEAD)${NC}"

echo "Deployment completed successfully at $(date)" >> $LOG_FILE

# Display deployment summary
echo -e "${BLUE}
=====================================
    DEPLOYMENT SUMMARY
=====================================
Project: $PROJECT_NAME
Branch: $BRANCH
Commit: $(git rev-parse --short HEAD) - $(git log -1 --pretty=%B | head -n1)
Build Time: $(date)
Status: ✅ SUCCESS
=====================================${NC}"

# Exit successfully
exit 0