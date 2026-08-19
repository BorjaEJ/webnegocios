#!/bin/zsh
set -e

project_dir="$(cd "$(dirname "$0")" && pwd)"
codex_bin="/Applications/ChatGPT.app/Contents/Resources/codex"

exec "$codex_bin" \
  --cd "$project_dir" \
  --sandbox workspace-write \
  --ask-for-approval on-request \
  --search \
  --no-alt-screen \
  'Continúa Web Agency Platform. Trabaja solo en este proyecto. Antes de modificar el VPS, inspecciona su estado por SSH y conserva aislados Inter-MAD, RadarAviso, Nginx, DNS y TLS. Implementa, valida build y prueba la URL publicada antes de afirmar que está terminado. Actualiza Git y la documentación de Obsidian pendiente en cada avance relevante.'
