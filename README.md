# Trotamundos

Quiz para estudiar banderas del mundo, la tabla periódica, literatura y los estados de México: tandas de 5 preguntas, tres niveles, pistas y duelo en red contra otra persona. Sin login, sin dependencias y sin build.

## Cómo jugar, paso a paso

No hace falta saber de computadoras. La primera vez toma unos 10 minutos; después, menos de uno.

### Paso 1. Instalar Node.js (solo la primera vez)

Node.js es un programa gratuito que el juego necesita para funcionar. Se instala como cualquier otro.

**En Windows**

1. Entra a <https://nodejs.org> y pulsa el botón verde de descarga (el que dice **LTS**).
2. Abre el archivo que se descargó (termina en `.msi`).
3. Pulsa **Next** en todas las pantallas, sin cambiar nada, y al final **Install** y **Finish**. Si Windows pregunta si permites hacer cambios, responde **Sí**.

**En Mac**

1. Entra a <https://nodejs.org> y pulsa el botón verde de descarga (el que dice **LTS**).
2. Abre el archivo que se descargó (termina en `.pkg`).
3. Pulsa **Continuar** en todas las pantallas y al final **Instalar**. Te pedirá la contraseña de tu Mac.

### Paso 2. Descargar el juego

1. Haz clic aquí: **[descargar Trotamundos](https://github.com/elionaz/trotamundos/archive/refs/heads/main.zip)**. Se guarda un archivo llamado `trotamundos-main.zip` en tu carpeta de **Descargas**.
2. Descomprímelo:
   - **Windows**: clic derecho sobre el archivo → **Extraer todo…** → **Extraer**.
   - **Mac**: doble clic sobre el archivo.

Queda una carpeta llamada `trotamundos-main`. En Windows suele quedar una carpeta `trotamundos-main` dentro de otra igual: la buena es la de dentro, la que tiene un archivo llamado `server.js`.

### Paso 3. Abrir una ventana de comandos en la carpeta del juego

Es una ventana donde se escriben órdenes con el teclado. Solo vas a escribir una.

- **Windows**: abre la carpeta `trotamundos-main`. Haz clic en la barra de arriba, donde aparece la ruta de la carpeta, borra lo que haya, escribe `powershell` y pulsa **Enter**. Se abre una ventana azul o negra.
- **Mac**: pulsa `Cmd` + barra espaciadora, escribe `Terminal` y pulsa **Enter**. En la ventana que se abre escribe `cd` seguido de un espacio (sin pulsar Enter todavía), arrastra la carpeta `trotamundos-main` hasta esa ventana y ahora sí pulsa **Enter**.

### Paso 4. Arrancar el juego

En esa ventana escribe esto y pulsa **Enter**:

```sh
node server.js
```

Debe aparecer una línea que dice `Trotamundos en http://localhost:5173`. **Deja esa ventana abierta mientras juegas**: si la cierras, el juego se apaga.

Si la computadora pregunta si permites que `node` acepte conexiones, responde **Permitir**.

### Paso 5. Jugar

Abre tu navegador de siempre (Chrome, Edge, Safari…), escribe `localhost:5173` en la barra de direcciones de arriba y pulsa **Enter**.

### Para terminar y para volver a jugar

- **Terminar**: cierra la ventana de comandos.
- **Otro día**: repite solo los pasos 3, 4 y 5. No hay que instalar ni descargar nada otra vez.

### Si algo no funciona

- **Dice que no reconoce o no encuentra `node`**: cierra la ventana de comandos, abre una nueva (paso 3) y prueba de nuevo. Si sigue igual, reinicia la computadora. Si aun así no funciona, repite el paso 1.
- **Dice que no encuentra `server.js`**: la ventana de comandos no está en la carpeta correcta. Repite el paso 3 fijándote en que sea la carpeta que contiene el archivo `server.js`.
- **El navegador dice que no puede abrir la página**: revisa que la ventana de comandos siga abierta y que muestre la línea `Trotamundos en http://localhost:5173`.

### Notas para quien ya sabe

- Con git: `git clone https://github.com/elionaz/trotamundos.git`.
- Otras formas de instalar Node.js: `brew install node` en Mac con [Homebrew](https://brew.sh), o el gestor de paquetes en Linux (por ejemplo `sudo apt install nodejs`). `node -v` confirma que quedó instalado.
- Otro puerto: `PORT=8080 node server.js` (en PowerShell: `$env:PORT=8080; node server.js`).
- Al arrancar, el servidor imprime también la dirección para otros dispositivos de la red local. Se detiene con `Ctrl+C`.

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
