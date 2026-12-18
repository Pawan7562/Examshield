#!/usr/bin/env bash
# 5-minute health watchdog for ExamShield (logs to /var/log/examshield_watchdog.log).
# Optional ALERT_WEBHOOK_URL in /var/www/examshield/.env.backup enables push alerts.
set -u
LOG_FILE="/var/log/examshield_watchdog.log"
BACKUP_DIR="/var/backups/examshield"
ENV_BACKUP="/var/www/examshield/.env.backup"
if [ -f "$ENV_BACKUP" ]; then
  # shellcheck disable=SC1090
  source "$ENV_BACKUP"
fi

ts() { date -Is; }
alert() {
  local msg="$1"
  echo "[$(ts)] ALERT: $msg" >> "$LOG_FILE"
  if [ -n "${ALERT_WEBHOOK_URL:-}" ]; then
    curl -sS -m 5 -X POST -H 'Content-Type: application/json' \
      -d "{\"text\":\"[ExamShield] ${msg}\"}" "$ALERT_WEBHOOK_URL" >/dev/null 2>&1 || true
  fi
}

# 1. Public API health
if ! curl -sf -m 6 "http://127.0.0.1:8081/api/health" >/dev/null 2>&1; then
  alert "Load balancer /api/health probe failed"
fi

# 2. Container health states (ExamShield only — never touches orderkare)
for c in examshield_postgres examshield_pgbouncer examshield_redis examshield_sandbox examshield-frontend-1 examshield_load_balancer examshield-backend-1 examshield-backend-2 examshield-backend-3 examshield-backend-4 examshield-backend-5 examshield-backend-6; do
  status="$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$c" 2>/dev/null || echo missing)"
  if [ "$status" != "healthy" ] && [ "$status" != "running" ]; then
    alert "Container $c is $status"
  fi
done

# 3. Disk usage threshold (85%)
disk_pct="$(df -P / | awk 'NR==2{gsub("%","",$5); print $5}')"
if [ "${disk_pct:-0}" -ge 85 ]; then
  alert "Root disk usage high: ${disk_pct}%"
fi

# 4. Available memory threshold (10% min free)
mem_avail_pct="$(free | awk '/^Mem:/ {printf "%d", ($7/$2)*100}')"
if [ "${mem_avail_pct:-100}" -le 10 ]; then
  alert "Host available RAM low: ${mem_avail_pct}% free"
fi

# 5. Backup freshness (<26 hours old)
latest_backup="$(ls -1t "${BACKUP_DIR}"/examshield_*.dump 2>/dev/null | head -n 1 || true)"
if [ -z "$latest_backup" ]; then
  alert "No PostgreSQL backup dump found in ${BACKUP_DIR}"
else
  age_sec=$(( $(date +%s) - $(stat -c %Y "$latest_backup") ))
  if [ "$age_sec" -gt 93600 ]; then
    alert "Latest backup is stale (${age_sec}s old): $latest_backup"
  fi
fi

# Keep watchdog log bounded (<5 MB)
if [ -f "$LOG_FILE" ] && [ "$(stat -c %s "$LOG_FILE")" -gt 5242880 ]; then
  tail -n 1000 "$LOG_FILE" > "${LOG_FILE}.tmp" && mv "${LOG_FILE}.tmp" "$LOG_FILE"
fi
