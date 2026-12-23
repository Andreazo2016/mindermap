#!/usr/bin/env bash
# Atualiza o MinderMap no servidor: puxa o código, reconstrói e sobe. As migrações rodam ao iniciar.
# Uso: deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f deploy/.env ] || { echo "Falta deploy/.env (copie de .env.example)"; exit 1; }
C=(docker compose -f deploy/compose.yml)
docker network inspect web >/dev/null 2>&1 || docker network create web >/dev/null

echo "→ Atualizando o código"
git pull --ff-only
echo "→ Construindo a imagem"
"${C[@]}" build
echo "→ Subindo"
"${C[@]}" up -d
docker image prune -f >/dev/null
"${C[@]}" ps
echo "✓ Deploy concluído"
