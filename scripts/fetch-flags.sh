#!/bin/sh
# Descarga las banderas SVG (dominio público, flagcdn.com) a flags/.
# Solo hace falta ejecutarlo una vez; los SVG quedan guardados en el repo.
set -eu
cd "$(dirname "$0")/.."
mkdir -p flags
for code in $(grep -oE '^[a-z]{2}\|' js/countries.js | tr -d '|'); do
  [ -s "flags/$code.svg" ] && continue
  curl -fsS --retry 3 -o "flags/$code.svg" "https://flagcdn.com/$code.svg" || echo "FALLO: $code" >&2
done
echo "Banderas en flags/: $(ls flags | wc -l | tr -d ' ')"
