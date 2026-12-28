@echo off
rem Arranca Trotamundos con doble clic (Windows).
rem Comprueba que todo este en su sitio, enciende el juego y abre el navegador.
title Trotamundos
cd /d "%~dp0"
if "%PORT%"=="" set PORT=5173

echo ==============================
echo   TROTAMUNDOS
echo ==============================
echo.

echo 1. Buscando los archivos del juego...
if not exist server.js (
  echo    FALTA: no encuentro el archivo server.js junto a este.
  echo    Primero descomprime el zip: clic derecho sobre el zip, "Extraer todo".
  echo    Despues abre este archivo desde la carpeta descomprimida.
  goto fin
)
echo    Listo.

echo 2. Buscando Node.js...
where node >nul 2>nul
if errorlevel 1 (
  echo    FALTA: Node.js no esta instalado.
  echo    Se va a abrir la pagina de descarga: pulsa el boton verde ^(LTS^),
  echo    abre el archivo que se descarga y pulsa Next hasta Install y Finish.
  echo    Cuando termine, vuelve a abrir este archivo.
  start "" "https://nodejs.org"
  goto fin
)
node -e "process.exit(+process.versions.node.split('.')[0] < 18 ? 1 : 0)"
if errorlevel 1 (
  echo    Tu Node.js es muy antiguo. Instala la version LTS desde https://nodejs.org
  start "" "https://nodejs.org"
  goto fin
)
for /f "delims=" %%v in ('node -v') do echo    Listo: Node.js %%v.

echo 3. Encendiendo el juego...
echo.
echo    El juego se abre en tu navegador: http://localhost:%PORT%
echo    DEJA ESTA VENTANA ABIERTA mientras juegas.
echo    Para apagar el juego, cierra esta ventana.
echo    Si Windows pregunta si permites el acceso a Node.js, responde Permitir.
echo.

rem El navegador se abre un par de segundos despues, cuando el juego ya responde.
start "" /b powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:%PORT%'"

node server.js

echo.
echo El juego se apago. Si salio un error arriba, copialo y pide ayuda.
echo Si dice EADDRINUSE, el juego ya estaba encendido en otra ventana.

:fin
echo.
pause
