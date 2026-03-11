#!/bin/bash
# scripts/backup-frontend.sh
# Backup diário do build e assets do frontend
# Adicionar ao crontab: 0 3 * * * /bin/bash /app/scripts/backup-frontend.sh >> /var/log/frontend-backup.log 2>&1

set -e

BACKUP_DIR="/backups/frontend"
DATE=$(date +%Y%m%d_%H%M%S)
APP_DIR="/app/frontend"

mkdir -p "$BACKUP_DIR"

echo "[${DATE}] Iniciando backup do frontend..."

# Backup do build e assets públicos
tar -czf "$BACKUP_DIR/frontend_${DATE}.tar.gz" \
  "$APP_DIR/.next/static" \
  "$APP_DIR/public" \
  "$APP_DIR/nginx"

# Sincronizar para S3 (opcional — requer aws-cli configurado)
# aws s3 sync "$APP_DIR/public" s3://seu-bucket/public --delete
# aws s3 sync "$APP_DIR/.next/static" s3://seu-bucket/_next/static --delete

# Manter apenas os últimos 7 dias
find "$BACKUP_DIR" -name "*.tar.gz" -mtime +7 -delete

echo "[${DATE}] Backup concluído: $BACKUP_DIR/frontend_${DATE}.tar.gz"
