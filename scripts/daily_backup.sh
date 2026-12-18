#!/usr/bin/env bash
# Daily automated PostgreSQL backup with integrity verification, 14-day retention,
# and optional off-VPS encrypted sync (configured via /var/www/examshield/.env.backup).
# Supported optional keys in .env.backup (chmod 600):
#   BACKUP_GPG_PASSPHRASE  - Encrypts dump via AES256 before off-VPS upload
#   BACKUP_RCLONE_REMOTE   - e.g., r2:examshield-backups/daily
#   BACKUP_S3_BUCKET       - e.g., s3://examshield-backups/daily
set -euo pipefail
umask 077

BACKUP_DIR="/var/backups/examshield"
ENV_BACKUP="/var/www/examshield/.env.backup"
if [ -f "$ENV_BACKUP" ]; then
  # shellcheck disable=SC1090
  source "$ENV_BACKUP"
fi

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"
STAMP="$(date +%F_%H%M%S)"
OUT_FILE="${BACKUP_DIR}/examshield_${STAMP}.dump"

docker exec examshield_postgres sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc --no-owner' > "$OUT_FILE"
if [ ! -s "$OUT_FILE" ]; then
  echo "[$(date -Is)] ERROR: Empty backup dump $OUT_FILE" >&2
  rm -f "$OUT_FILE"
  exit 1
fi

pg_restore_count="$(docker exec -i examshield_postgres pg_restore -l < "$OUT_FILE" | wc -l)"
if [ "$pg_restore_count" -lt 10 ]; then
  echo "[$(date -Is)] ERROR: Backup TOC too small ($pg_restore_count lines) for $OUT_FILE" >&2
  exit 1
fi

UPLOAD_FILE="$OUT_FILE"
if [ -n "${BACKUP_GPG_PASSPHRASE:-}" ] && command -v gpg >/dev/null 2>&1; then
  ENC_FILE="${OUT_FILE}.gpg"
  printf '%s' "$BACKUP_GPG_PASSPHRASE" | gpg --batch --yes --passphrase-fd 0 --symmetric --cipher-algo AES256 -o "$ENC_FILE" "$OUT_FILE"
  UPLOAD_FILE="$ENC_FILE"
fi

if [ -n "${BACKUP_RCLONE_REMOTE:-}" ] && command -v rclone >/dev/null 2>&1; then
  rclone copy "$UPLOAD_FILE" "$BACKUP_RCLONE_REMOTE" --quiet
  echo "[$(date -Is)] SYNCED_RCLONE: $BACKUP_RCLONE_REMOTE/$(basename "$UPLOAD_FILE")"
elif [ -n "${BACKUP_S3_BUCKET:-}" ] && command -v aws >/dev/null 2>&1; then
  aws s3 cp "$UPLOAD_FILE" "${BACKUP_S3_BUCKET%/}/$(basename "$UPLOAD_FILE")" --sse AES256 --only-show-errors
  echo "[$(date -Is)] SYNCED_S3: ${BACKUP_S3_BUCKET%/}/$(basename "$UPLOAD_FILE")"
fi

if [ "$UPLOAD_FILE" != "$OUT_FILE" ] && [ -f "$UPLOAD_FILE" ]; then
  rm -f "$UPLOAD_FILE"
fi

find "$BACKUP_DIR" -name 'examshield_*.dump' -type f -mtime +14 -delete
echo "[$(date -Is)] OK: $OUT_FILE ($(du -h "$OUT_FILE" | awk '{print $1}'), ${pg_restore_count} TOC entries)"
