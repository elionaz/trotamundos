# Trotamundos

Quiz para estudiar banderas del mundo, la tabla periódica, literatura y los estados de México: tandas de 5 preguntas, tres niveles, pistas y duelo en red contra otra persona. Sin login, sin dependencias y sin build.

## Descargar y jugar

1. Instala Node.js: es lo único que hace falta. Los pasos están en [Instalar Node.js](#instalar-nodejs), más abajo.
2. Descarga el juego: **[trotamundos-main.zip](https://github.com/elionaz/trotamundos/archive/refs/heads/main.zip)** y descomprímelo. (O con git: `git clone https://github.com/elionaz/trotamundos.git`.)
3. Abre una terminal dentro de la carpeta descomprimida (`trotamundos-main`; [cómo abrirla](#abrir-una-terminal-en-la-carpeta-del-juego)) y ejecuta:

   ```sh
   node server.js
   ```

4. Abre <http://localhost:5173> en el navegador.

Al arrancar imprime también la dirección para otros dispositivos de tu red local. Para cerrarlo, `Ctrl+C` en la terminal. Si el puerto está ocupado: `PORT=8080 node server.js` (en Windows, con PowerShell: `$env:PORT=8080; node server.js`).

## Instalar Node.js

Node.js es el programa que hace funcionar el juego. Es gratuito y se instala una sola vez.

**Windows**

1. Entra a <https://nodejs.org> y pulsa el botón de descarga de la versión **LTS**. Se baja un archivo `.msi`.
2. Ábrelo y pulsa **Next** en todos los pasos, dejando las opciones como vienen, hasta **Install** y **Finish**.

**Mac**

1. Entra a <https://nodejs.org> y pulsa el botón de descarga de la versión **LTS**. Se baja un archivo `.pkg`.
2. Ábrelo y pulsa **Continuar** hasta **Instalar**. Pedirá la contraseña de la computadora.

Quien use [Homebrew](https://brew.sh) puede hacerlo con `brew install node`.

**Linux**

Con el gestor de paquetes de la distribución; por ejemplo, en Ubuntu o Debian: `sudo apt install nodejs`.

**Comprobar que quedó instalado**

Abre una terminal **nueva** (si ya tenías una abierta, ciérrala y vuelve a abrirla) y escribe:

```sh
node -v
```

Si responde con un número de versión, por ejemplo `v24.11.0`, ya está. Si dice que no reconoce o no encuentra `node`, cierra todas las terminales, abre una nueva y prueba otra vez; en Windows a veces hace falta reiniciar la computadora.

### Abrir una terminal en la carpeta del juego

- **Windows**: abre la carpeta `trotamundos-main` en el Explorador de archivos, haz clic en la barra de direcciones de arriba, escribe `powershell` y pulsa Enter. Al descomprimir, Windows suele dejar una carpeta `trotamundos-main` dentro de otra con el mismo nombre: la buena es la de dentro, la que contiene `server.js`.
- **Mac**: abre la app **Terminal** (búscala con Spotlight, `Cmd` + espacio), escribe `cd ` con un espacio al final, arrastra la carpeta `trotamundos-main` desde Finder a la ventana y pulsa Enter.
- **Linux**: en el gestor de archivos, clic derecho dentro de la carpeta y **Abrir en una terminal**.

Ahí es donde se escribe `node server.js`.

## Duelo en red local

En la pantalla de inicio: pon tu nombre, elige nivel y pulsa **Crear sala**. La otra persona, conectada a la misma red, abre la dirección que aparece (o entra a la app y escribe el código de 4 letras) y la partida empieza sola.

- Las mismas 5 banderas para los dos, a la vez. 30 s por pregunta (60 s en Hard).
- Puntos por rapidez: cada bandera empieza valiendo 200 puntos y baja de forma continua con el cronómetro hasta 0; el valor se ve en vivo en el marcador. Cada pista usada le quita un 25 %.
- Gana quien sume más puntos.
- Racha: se cuentan tus victorias o derrotas seguidas en duelos (un empate la pone a cero). Se guarda en tu navegador, así que continúa aunque crees otra sala o se reinicie el servidor.
- Al terminar se puede pedir revancha.
- Si macOS pregunta si `node` puede aceptar conexiones entrantes, hay que permitirlo.

## Duelo desde redes distintas

El duelo necesita que las dos personas lleguen al mismo servidor. Si no están en la misma red, quien crea la sala abre un túnel y la otra persona solo abre un enlace, sin instalar nada:

1. Quien invita arranca el juego (`node server.js`) y, en otra terminal, un túnel con [ngrok](https://ngrok.com) (cuenta gratuita):

   ```sh
   ngrok http 5173
   ```

2. ngrok muestra una dirección `https://….ngrok-free.app`. Quien invita crea la sala y le manda a la otra persona esa dirección con el código al final: `https://….ngrok-free.app/?room=ABCD`.

A tener en cuenta:

- La dirección que muestra la sala de espera es la de la red local y no sirve desde fuera: hay que usar la de ngrok.
- Mientras el túnel está abierto, cualquiera que tenga el enlace puede entrar (no hay login). Se cierra con `Ctrl+C`.
- Los túneles rápidos de Cloudflare (`cloudflared`) no sirven: no admiten Server-Sent Events, que es lo que sincroniza el duelo.
- Alternativa sin exponer nada a internet: que las dos personas instalen [Tailscale](https://tailscale.com); quedan como en la misma red y el duelo funciona igual que en local.

## Cómo funciona

Hay cuatro temas, que se eligen en la pantalla de inicio. Los niveles, las pistas, los puntos y el duelo funcionan igual en todos.

| Tema | Se muestra | Hay que decir | Pistas |
| --- | --- | --- | --- |
| Banderas (195) | La bandera | El país | Continente, capital, primera letra |
| Tabla periódica (118) | El símbolo | El elemento | Familia, número atómico, primera letra |
| Literatura (59) | El título de una obra | El autor (vale el apellido) | País de origen, otra obra suya, primera letra |
| Estados de México (32) | Una descripción del estado | El estado | Región, otro dato o la capital, primera letra |

- **Easy**: banderas muy conocidas, 4 opciones.
- **Medium**: menos conocidas, las 4 opciones son del mismo continente.
- **Hard**: las más difíciles, hay que escribir el nombre, con 3 oportunidades por pregunta (no importan acentos ni mayúsculas, vale en español o en inglés).
- **Pista**: hasta 3 por pregunta — continente, capital y primera letra.
- **Puntos**: acertar sin pistas vale 100; con 1 pista 75, con 2 pistas 50 y con 3 pistas 25. Fallar vale 0. Máximo 500 por tanda.
- **Cronómetro**: el interruptor de la pantalla de inicio mide cuánto tardas en responder cada tanda (se detiene entre pregunta y pregunta) y muestra el tiempo en los resultados. No cambia los puntos y no se usa en los duelos, que ya tienen cuenta atrás.
- Teclado: `1`–`4` para elegir, `H` para pista, `Enter` para continuar.
- Interfaz en español o inglés (botón arriba a la derecha). El idioma, el cronómetro y la mejor puntuación (en puntos) por nivel se guardan en el navegador.

## Archivos

- `js/elements.js`, `js/literature.js`, `js/states.js` — los otros temas, una línea por entrada (el formato está explicado al principio de cada archivo).
- `js/countries.js` — los 195 países: nombres, capitales, continente y nivel. Para mover un país de nivel se cambia su letra (`e`, `m`, `h`).
- `js/i18n.js` — textos de la interfaz.
- `js/app.js` — lógica del quiz.
- `js/multiplayer.js` y `server.js` — duelo en red: el servidor reparte las banderas y sincroniza las salas.
- `flags/` — banderas SVG (dominio público, de flagcdn.com). `scripts/fetch-flags.sh` las vuelve a descargar si faltan.
