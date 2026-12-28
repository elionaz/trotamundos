#!/bin/bash
# Arranca Trotamundos con doble clic (Mac; en Linux: bash Jugar-en-Mac.command).
# Comprueba que todo esté en su sitio, enciende el juego y abre el navegador.
cd "$(dirname "$0")" || exit 1
PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"
PORT="${PORT:-5173}"
URL="http://localhost:$PORT"

abrir() { if command -v open >/dev/null 2>&1; then open "$1"; else xdg-open "$1" >/dev/null 2>&1; fi; }
salir() { echo; read -r -p "Pulsa Enter para cerrar. " _; exit "$1"; }

clear
echo "=============================="
echo "  TROTAMUNDOS"
echo "=============================="
echo

echo "1. Buscando los archivos del juego..."
if [ ! -f server.js ]; then
  echo "   FALTA: no encuentro el archivo server.js junto a este."
  echo "   Descomprime el zip completo y abre este archivo desde la carpeta descomprimida."
  salir 1
fi
echo "   Listo."

echo "2. Buscando Node.js..."
if ! command -v node >/dev/null 2>&1; then
  echo "   FALTA: Node.js no esta instalado."
  echo "   Se va a abrir la pagina de descarga: pulsa el boton verde (LTS),"
  echo "   abre el archivo que se descarga y pulsa Continuar hasta Instalar."
  echo "   Cuando termine, vuelve a abrir este archivo."
  abrir "https://nodejs.org"
  salir 1
fi
if ! node -e "process.exit(+process.versions.node.split('.')[0] < 18 ? 1 : 0)"; then
  echo "   Tu Node.js ($(node -v)) es muy antiguo. Instala la version LTS desde https://nodejs.org"
  abrir "https://nodejs.org"
  salir 1
fi
echo "   Listo: Node.js $(node -v)."

echo "3. Encendiendo el juego..."
if curl -fs -m 2 "$URL/api/info" >/dev/null 2>&1; then
  echo "   El juego ya estaba encendido. Abriendo el navegador..."
  abrir "$URL"
  salir 0
fi

# En cuanto el juego responde, se abre el navegador.
(
  for _ in $(seq 1 60); do
    if curl -fs -m 1 "$URL/api/info" >/dev/null 2>&1; then abrir "$URL"; exit 0; fi
    sleep 0.25
  done
) &

echo
echo "   El juego se abre en tu navegador: $URL"
echo "   DEJA ESTA VENTANA ABIERTA mientras juegas."
echo "   Para apagar el juego, cierra esta ventana."
echo
node server.js
echo
echo "El juego se apago. Si salio un error arriba, copialo y pide ayuda."
salir 1
