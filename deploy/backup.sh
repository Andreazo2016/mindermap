#!/usr/bin/env bash
# Backup do SQLite do MinderMap: cópia consistente (VACUUM INTO) e envio pelo rclone.
# Uso: deploy/backup.sh   (cron diário). RCLONE_REMOTE e RETENCAO_* vêm do deploy/.env.
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; . deploy/.env; set +a

DIR=/var/backups/mindermap
ARQ="mindermap-$(date +%F).db"
mkdir -p "$DIR"

# Cópia feita pelo próprio SQLite, consistente mesmo com o app rodando.
docker compose -f deploy/compose.yml exec -T web node -e "
  const {DatabaseSync}=require('node:sqlite');
  new DatabaseSync('/data/mindermap.db').exec(\"VACUUM INTO '/data/$ARQ'\");"
docker compose -f deploy/compose.yml cp "web:/data/$ARQ" "$DIR/$ARQ"
docker compose -f deploy/compose.yml exec -T web rm -f "/data/$ARQ"
gzip -f "$DIR/$ARQ"

find "$DIR" -name 'mindermap-*.db.gz' -mtime +"${RETENCAO_LOCAL_DIAS:-7}" -delete
if [ -n "${RCLONE_REMOTE:-}" ]; then
  rclone copy "$DIR/$ARQ.gz" "$RCLONE_REMOTE"
  rclone delete --min-age "${RETENCAO_REMOTA_DIAS:-60}d" "$RCLONE_REMOTE"
fi
echo "$(date -Is) backup ok: $ARQ.gz"
