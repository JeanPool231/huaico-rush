#!/usr/bin/env sh
# Huaico Rush · abre el juego en el navegador con un servidor local.
# La cámara solo funciona en localhost o https, por eso no basta con abrir el .html.
cd "$(dirname "$0")" || exit 1
PUERTO=8000
URL="http://localhost:$PUERTO/index.html"
echo "Huaico Rush en $URL  (Ctrl+C para cerrar)"
( sleep 1; xdg-open "$URL" 2>/dev/null || open "$URL" 2>/dev/null ) &
if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server "$PUERTO"
else
  python -m http.server "$PUERTO"
fi
