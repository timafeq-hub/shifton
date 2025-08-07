#!/bin/bash

# =====================================
# ShiftOn FandomFest 2025 - Database Backup Script
# Automated PostgreSQL backup with rotation
# =====================================

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BACKUP_DIR="/backups/shifton-fest"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="shifton_fest_backup_$DATE"
LOG_FILE="$BACKUP_DIR/backup.log"
RETENTION_DAYS=30
MAX_BACKUPS=50

# Database configuration (from environment variables)
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-shifton_fest}"
DB_USER="${DB_USER:-postgres}"
DB_PASSWORD="${DB_PASSWORD}"

# S3/R2 configuration for remote backups
S3_BUCKET="${BACKUP_S3_BUCKET}"
S3_PREFIX="database-backups"

# Function to log with timestamp
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a $LOG_FILE
}

# Function to handle errors
handle_error() {
    log "❌ Error: $1"
    exit 1
}

# Create backup directory if it doesn't exist
mkdir -p $BACKUP_DIR

log "🗄️  Starting database backup for $DB_NAME"

# Check if PostgreSQL tools are available
if ! command -v pg_dump &> /dev/null; then
    handle_error "pg_dump not found. Please install PostgreSQL client tools."
fi

# Set password from environment
export PGPASSWORD="$DB_PASSWORD"

# Create backup
log "📦 Creating database dump..."
pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
    --verbose \
    --format=custom \
    --compress=9 \
    --file="$BACKUP_DIR/$BACKUP_NAME.dump" || handle_error "pg_dump failed"

# Create SQL backup as well
log "📝 Creating SQL backup..."
pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
    --verbose \
    --format=plain \
    --compress=0 \
    --file="$BACKUP_DIR/$BACKUP_NAME.sql" || handle_error "SQL backup failed"

# Compress SQL file
log "🗜️  Compressing SQL backup..."
gzip "$BACKUP_DIR/$BACKUP_NAME.sql" || handle_error "Compression failed"

# Get backup sizes
DUMP_SIZE=$(du -h "$BACKUP_DIR/$BACKUP_NAME.dump" | cut -f1)
SQL_SIZE=$(du -h "$BACKUP_DIR/$BACKUP_NAME.sql.gz" | cut -f1)

log "✅ Backup completed:"
log "   - Custom format: $BACKUP_NAME.dump ($DUMP_SIZE)"
log "   - SQL format: $BACKUP_NAME.sql.gz ($SQL_SIZE)"

# Upload to S3/R2 if configured
if [ ! -z "$S3_BUCKET" ]; then
    log "☁️  Uploading to S3/R2..."
    
    if command -v aws &> /dev/null; then
        # Upload both files
        aws s3 cp "$BACKUP_DIR/$BACKUP_NAME.dump" "s3://$S3_BUCKET/$S3_PREFIX/$BACKUP_NAME.dump" || log "⚠️  Failed to upload dump file"
        aws s3 cp "$BACKUP_DIR/$BACKUP_NAME.sql.gz" "s3://$S3_BUCKET/$S3_PREFIX/$BACKUP_NAME.sql.gz" || log "⚠️  Failed to upload SQL file"
        
        log "✅ Backup uploaded to S3/R2"
    else
        log "⚠️  AWS CLI not found, skipping remote backup"
    fi
fi

# Cleanup old local backups
log "🧹 Cleaning up old backups..."

# Remove backups older than retention period
find $BACKUP_DIR -name "shifton_fest_backup_*.dump" -mtime +$RETENTION_DAYS -delete 2>/dev/null || true
find $BACKUP_DIR -name "shifton_fest_backup_*.sql.gz" -mtime +$RETENTION_DAYS -delete 2>/dev/null || true

# Keep only the latest N backups
DUMP_COUNT=$(ls -1 $BACKUP_DIR/shifton_fest_backup_*.dump 2>/dev/null | wc -l)
if [ $DUMP_COUNT -gt $MAX_BACKUPS ]; then
    EXCESS=$((DUMP_COUNT - MAX_BACKUPS))
    ls -1t $BACKUP_DIR/shifton_fest_backup_*.dump | tail -n $EXCESS | xargs rm -f
    ls -1t $BACKUP_DIR/shifton_fest_backup_*.sql.gz | tail -n $EXCESS | xargs rm -f
    log "🗑️  Removed $EXCESS old backup(s)"
fi

# Backup verification
log "🔍 Verifying backup integrity..."
if pg_restore --list "$BACKUP_DIR/$BACKUP_NAME.dump" > /dev/null 2>&1; then
    log "✅ Backup verification successful"
else
    handle_error "Backup verification failed"
fi

# Generate backup report
REMAINING_BACKUPS=$(ls -1 $BACKUP_DIR/shifton_fest_backup_*.dump 2>/dev/null | wc -l)
TOTAL_SIZE=$(du -sh $BACKUP_DIR | cut -f1)

log "📊 Backup Summary:"
log "   - Database: $DB_NAME@$DB_HOST:$DB_PORT"
log "   - Backup location: $BACKUP_DIR"
log "   - Total backups: $REMAINING_BACKUPS"
log "   - Total size: $TOTAL_SIZE"
log "   - Retention: $RETENTION_DAYS days, max $MAX_BACKUPS files"

# Send notification if webhook is configured
if [ ! -z "$BACKUP_WEBHOOK_URL" ]; then
    log "📢 Sending backup notification..."
    
    curl -X POST "$BACKUP_WEBHOOK_URL" \
         -H "Content-Type: application/json" \
         -d "{
           \"text\": \"✅ Database backup completed successfully\",
           \"details\": {
             \"database\": \"$DB_NAME\",
             \"backup_file\": \"$BACKUP_NAME.dump\",
             \"size\": \"$DUMP_SIZE\",
             \"timestamp\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"
           }
         }" 2>/dev/null || log "⚠️  Failed to send notification"
fi

log "🎉 Database backup completed successfully!"

# Clean up environment
unset PGPASSWORD

exit 0