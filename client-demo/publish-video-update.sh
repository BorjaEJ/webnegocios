#!/usr/bin/env bash
set -euo pipefail

server="root@169.58.58.188"
source_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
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
  "$source_dir/aula-unica.html" \
  "$source_dir/robots.txt" \
  "$source_dir/sitemap.xml" \
  "$source_dir/area-cliente.html" \
  "$source_dir/contact-route.ts" \
  "$source_dir/client-area-route.ts" \
  "$source_dir/admin-clients-route.ts" \
  "$source_dir/admin-client-area-route.ts" \
  "$source_dir/admin-agenda-route.ts" \
  "$source_dir/admin-login-route.ts" \
  "$source_dir/admin-password-route.ts" \
  "$source_dir/adapta-route.ts" \
  "$source_dir/checkout-route.ts" \
  "$source_dir/stripe-webhook-route.ts" \
  "$source_dir/adapta-manifest.json" \
  "$source_dir/assets/icons/icon-192.png" \
  "$source_dir/assets/icons/icon-512.png" \
  "$source_dir/assets/icons/icon-maskable-512.png" \
  "$source_dir/assets/icons/apple-touch-icon.png" \
  "$source_dir/assets/icons/favicon.ico" \
  "$source_dir/assets/photos/aula-clase.jpg" \
  "$source_dir/assets/photos/sesion-individual.jpg" \
  "$source_dir/assets/photos/reunion-familia.jpg" \
  "$source_dir/assets/photos/lectoescritura.jpg" \
  "$source_dir/assets/photos/matematicas.jpg" \
  "$source_dir/plans.ts" \
  "$source_dir/user-store.ts" \
  "$source_dir/auth.ts" \
  "$source_dir/auth-request-route.ts" \
  "$source_dir/auth-verify-route.ts" \
  "$source_dir/auth-logout-route.ts" \
  "$source_dir/me-route.ts" \
  "$source_dir/subscribe-route.ts" \
  "$source_dir/portal-route.ts" \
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

install -d "$project/apps/web/app/nutricion" "$project/apps/web/app/api/adapta" "$project/apps/web/app/api/checkout" "$project/apps/web/app/api/stripe-webhook" "$project/apps/web/app/api/auth/request" "$project/apps/web/app/api/auth/verify" "$project/apps/web/app/api/auth/logout" "$project/apps/web/app/api/me" "$project/apps/web/app/api/subscribe" "$project/apps/web/app/api/portal" "$project/apps/web/app/api/contact" "$project/apps/web/app/api/client-area" "$project/apps/web/app/api/admin/clients" "$project/apps/web/app/api/admin/client-area" "$project/apps/web/app/api/admin/agenda" "$project/apps/web/app/api/auth/login-password" "$project/apps/web/app/api/admin/password" "$project/apps/web/public/videos" "$project/apps/web/public/images"
install -m 0644 "$staging/page.tsx" "$project/apps/web/app/page.tsx"
install -m 0644 "$staging/motor-premium.html" "$project/apps/web/public/motor-premium.html"
install -m 0644 "$staging/academia-idiomas.html" "$project/apps/web/public/academia-idiomas.html"
install -m 0644 "$staging/adapta-aula.html" "$project/apps/web/public/adapta-aula.html"
install -m 0644 "$staging/aula-unica.html" "$project/apps/web/public/aula-unica.html"
install -m 0644 "$staging/robots.txt" "$project/apps/web/public/robots.txt"
install -m 0644 "$staging/sitemap.xml" "$project/apps/web/public/sitemap.xml"
install -m 0644 "$staging/area-cliente.html" "$project/apps/web/public/area-cliente.html"
install -m 0644 "$staging/contact-route.ts" "$project/apps/web/app/api/contact/route.ts"
install -m 0644 "$staging/client-area-route.ts" "$project/apps/web/app/api/client-area/route.ts"
install -m 0644 "$staging/admin-clients-route.ts" "$project/apps/web/app/api/admin/clients/route.ts"
install -m 0644 "$staging/admin-client-area-route.ts" "$project/apps/web/app/api/admin/client-area/route.ts"
install -m 0644 "$staging/admin-agenda-route.ts" "$project/apps/web/app/api/admin/agenda/route.ts"
install -m 0644 "$staging/admin-login-route.ts" "$project/apps/web/app/api/auth/login-password/route.ts"
install -m 0644 "$staging/admin-password-route.ts" "$project/apps/web/app/api/admin/password/route.ts"
install -m 0644 "$staging/adapta-route.ts" "$project/apps/web/app/api/adapta/route.ts"
rm -f "$project/apps/web/app/adapta-store.ts"
install -m 0644 "$staging/checkout-route.ts" "$project/apps/web/app/api/checkout/route.ts"
install -m 0644 "$staging/stripe-webhook-route.ts" "$project/apps/web/app/api/stripe-webhook/route.ts"
install -m 0644 "$staging/adapta-manifest.json" "$project/apps/web/public/adapta-manifest.json"
install -m 0644 "$staging/icon-192.png" "$project/apps/web/public/images/icon-192.png"
install -m 0644 "$staging/icon-512.png" "$project/apps/web/public/images/icon-512.png"
install -m 0644 "$staging/icon-maskable-512.png" "$project/apps/web/public/images/icon-maskable-512.png"
install -m 0644 "$staging/apple-touch-icon.png" "$project/apps/web/public/images/apple-touch-icon.png"
install -m 0644 "$staging/favicon.ico" "$project/apps/web/app/favicon.ico"
install -m 0644 "$staging/aula-clase.jpg" "$project/apps/web/public/images/aula-clase.jpg"
install -m 0644 "$staging/sesion-individual.jpg" "$project/apps/web/public/images/sesion-individual.jpg"
install -m 0644 "$staging/reunion-familia.jpg" "$project/apps/web/public/images/reunion-familia.jpg"
install -m 0644 "$staging/lectoescritura.jpg" "$project/apps/web/public/images/lectoescritura.jpg"
install -m 0644 "$staging/matematicas.jpg" "$project/apps/web/public/images/matematicas.jpg"
install -m 0644 "$staging/plans.ts" "$project/apps/web/app/plans.ts"
install -m 0644 "$staging/user-store.ts" "$project/apps/web/app/user-store.ts"
install -m 0644 "$staging/auth.ts" "$project/apps/web/app/auth.ts"
install -m 0644 "$staging/auth-request-route.ts" "$project/apps/web/app/api/auth/request/route.ts"
install -m 0644 "$staging/auth-verify-route.ts" "$project/apps/web/app/api/auth/verify/route.ts"
install -m 0644 "$staging/auth-logout-route.ts" "$project/apps/web/app/api/auth/logout/route.ts"
install -m 0644 "$staging/me-route.ts" "$project/apps/web/app/api/me/route.ts"
install -m 0644 "$staging/subscribe-route.ts" "$project/apps/web/app/api/subscribe/route.ts"
install -m 0644 "$staging/portal-route.ts" "$project/apps/web/app/api/portal/route.ts"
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
pnpm --filter web add @anthropic-ai/sdk stripe
pnpm --filter web build

web_pid="$(ss -ltnp '( sport = :3100 )' | sed -n 's/.*pid=\([0-9]*\).*/\1/p' | head -n1)"
if [ -n "$web_pid" ]; then
  web_shell="$(ps -o ppid= -p "$web_pid" | tr -d ' ')"
  web_pnpm="$(ps -o ppid= -p "$web_shell" | tr -d ' ')"
  kill -TERM "$web_pid" "$web_shell" "$web_pnpm" 2>/dev/null || true
fi
# next start ignores HOSTNAME for its bind address (always binds 0.0.0.0) - port 3100 is kept
# unreachable from the internet via the VPS firewall instead (ufw), not by binding here.
setsid env PORT=3100 pnpm --filter web start >/tmp/web-agency-web.log 2>&1 </dev/null &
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
