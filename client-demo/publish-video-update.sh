#!/usr/bin/env bash
set -euo pipefail

server="root@169.58.58.188"
source_dir="/Users/borjaespanajurado/Documents/Codex/2026-08-17/realtime-voice-chat-2/work/client-demo"
staging="/tmp/web-agency-video-update"
free_video="$source_dir/assets/automotive-electronics-startup-v1.mp4"

# Pexels license: free use on websites; downloaded locally so the demo does not depend on hotlinking.
if [ ! -s "$free_video" ]; then
  curl --fail --location --retry 2 "https://videos.pexels.com/video-files/32084013/13676402_640_360_60fps.mp4" -o "$free_video"
fi

ssh "$server" "rm -rf '$staging' && mkdir -p '$staging'"
scp \
  "$source_dir/page.tsx" \
  "$source_dir/motor-premium.html" \
  "$source_dir/academia-idiomas.html" \
  "$source_dir/adapta-aula.html" \
  "$source_dir/adapta-route.ts" \
  "$source_dir/nutrition-page.tsx" \
  "$source_dir/nutrition-premium.html" \
  "$source_dir/admin-page.tsx" \
  "$source_dir/lead-store.ts" \
  "$source_dir/conversion-tools.tsx" \
  "$source_dir/nutrition-guide.tsx" \
  "$source_dir/film.css" \
  "$source_dir/live-theme.css" \
  "$source_dir/layout.tsx" \
  "$source_dir/overflow-fix.css" \
  "$source_dir/mobile-fix.css" \
  "$source_dir/assets/automotive-ecu-premium-editorial-v2.png" \
  "$source_dir/assets/nutrition-editorial-prep-v2.png" \
  "$free_video" \
  "$source_dir/assets/nutrition-food-loop-v1.mp4" \
  "$server:$staging/"

ssh "$server" 'bash -s' <<'REMOTE'
set -euo pipefail
project="/root/web-agency-platform"
staging="/tmp/web-agency-video-update"

install -d "$project/apps/web/app/nutricion" "$project/apps/web/app/api/adapta" "$project/apps/web/public/videos" "$project/apps/web/public/images"
install -m 0644 "$staging/page.tsx" "$project/apps/web/app/page.tsx"
install -m 0644 "$staging/motor-premium.html" "$project/apps/web/public/motor-premium.html"
install -m 0644 "$staging/academia-idiomas.html" "$project/apps/web/public/academia-idiomas.html"
install -m 0644 "$staging/adapta-aula.html" "$project/apps/web/public/adapta-aula.html"
install -m 0644 "$staging/adapta-route.ts" "$project/apps/web/app/api/adapta/route.ts"
install -m 0644 "$staging/nutrition-page.tsx" "$project/apps/web/app/nutricion/page.tsx"
install -m 0644 "$staging/nutrition-premium.html" "$project/apps/web/public/nutrition-premium.html"
install -m 0644 "$staging/admin-page.tsx" "$project/apps/web/app/admin/page.tsx"
install -m 0644 "$staging/lead-store.ts" "$project/apps/web/app/lead-store.ts"
install -m 0644 "$staging/conversion-tools.tsx" "$project/apps/web/app/conversion-tools.tsx"
install -m 0644 "$staging/nutrition-guide.tsx" "$project/apps/web/app/nutrition-guide.tsx"
install -m 0644 "$staging/film.css" "$project/apps/web/app/film.css"
install -m 0644 "$staging/live-theme.css" "$project/apps/web/app/live-theme.css"
install -m 0644 "$staging/layout.tsx" "$project/apps/web/app/layout.tsx"
install -m 0644 "$staging/overflow-fix.css" "$project/apps/web/app/overflow-fix.css"
install -m 0644 "$staging/mobile-fix.css" "$project/apps/web/app/mobile-fix.css"
install -m 0644 "$staging/automotive-ecu-premium-editorial-v2.png" "$project/apps/web/public/images/automotive-ecu-premium-editorial-v2.png"
install -m 0644 "$staging/nutrition-editorial-prep-v2.png" "$project/apps/web/public/images/nutrition-editorial-prep-v2.png"
install -m 0644 "$staging/automotive-electronics-startup-v1.mp4" "$project/apps/web/public/videos/automotive-electronics-startup-v1.mp4"
install -m 0644 "$staging/nutrition-food-loop-v1.mp4" "$project/apps/web/public/videos/nutrition-food-loop-v1.mp4"

cd "$project"
pnpm --filter web build

web_pid="$(ss -ltnp '( sport = :3100 )' | sed -n 's/.*pid=\([0-9]*\).*/\1/p' | head -n1)"
if [ -n "$web_pid" ]; then
  web_shell="$(ps -o ppid= -p "$web_pid" | tr -d ' ')"
  web_pnpm="$(ps -o ppid= -p "$web_shell" | tr -d ' ')"
  kill -TERM "$web_pid" "$web_shell" "$web_pnpm" 2>/dev/null || true
fi
setsid env PORT=3100 HOSTNAME=0.0.0.0 pnpm --filter web start >/tmp/web-agency-web.log 2>&1 </dev/null &
for attempt in $(seq 1 20); do
  if curl --fail --silent --show-error http://127.0.0.1:3100/ >/dev/null 2>&1; then
    break
  fi
  if [ "$attempt" -eq 20 ]; then
    tail -80 /tmp/web-agency-web.log >&2 || true
    echo "El servicio web no respondió en el puerto 3100 tras 20 segundos." >&2
    exit 1
  fi
  sleep 1
done
echo "Publicado y verificado: http://169.58.58.188:3100/"
REMOTE
