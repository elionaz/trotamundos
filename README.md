# Trotamundos

Quiz para estudiar banderas del mundo, la tabla periódica, literatura y los estados de México: tandas de 5 preguntas, tres niveles, pistas y duelo en red contra otra persona. Sin login, sin dependencias y sin build.

## Jugar ahora

**<https://trotamundos.elionaz.com>**

Abre ese enlace en el navegador y listo: no hay que instalar ni descargar nada. Sirve en computadora y en celular, y los duelos funcionan aunque las dos personas estén en lugares distintos: una crea la sala y le manda a la otra la dirección que aparece.

## Instalarlo en tu computadora, paso a paso

Solo hace falta si quieres jugar sin internet o tener tu propia copia. No hace falta saber de computadoras. La primera vez toma unos 10 minutos; después, menos de uno.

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

### Paso 3. Abrir el juego con doble clic

Dentro de la carpeta `trotamundos-main` hay un archivo que lo hace todo: revisa que no falte nada, enciende el juego y abre el navegador.

- **Windows**: doble clic en **`Jugar-en-Windows`**. Si aparece un aviso azul de «Windows protegió su PC», pulsa **Más información** y luego **Ejecutar de todas formas**. Si pregunta si permites el acceso a Node.js, responde **Permitir**.
- **Mac**: doble clic en **`Jugar-en-Mac`**. La primera vez el Mac puede negarse a abrirlo por venir de internet: en ese caso haz clic derecho sobre el archivo → **Abrir** → **Abrir**. Si tampoco te deja, mira «Si algo no funciona», más abajo.

Se abre una ventana con texto que va diciendo qué revisa, y a los pocos segundos el juego aparece en tu navegador. **Deja esa ventana abierta mientras juegas**: si la cierras, el juego se apaga.

Si te falta Node.js, la ventana te lo dice y abre sola la página para descargarlo (paso 1).

### Para terminar y para volver a jugar

- **Terminar**: cierra la ventana de texto.
- **Otro día**: solo el paso 3, el doble clic. No hay que instalar ni descargar nada otra vez.

### Si algo no funciona

- **La ventana dice que falta Node.js**, aunque ya lo instalaste: reinicia la computadora y vuelve a hacer doble clic.
- **La ventana dice que no encuentra `server.js`**: abriste el archivo sin descomprimir el zip, o lo moviste fuera de su carpeta. Repite el paso 2 y ábrelo desde la carpeta `trotamundos-main`.
- **El navegador no se abre solo**: ábrelo tú, escribe `localhost:5173` en la barra de direcciones y pulsa **Enter**.
- **El navegador dice que no puede abrir la página**: revisa que la ventana de texto siga abierta.
- **El Mac no deja abrir `Jugar-en-Mac`**: pulsa `Cmd` + barra espaciadora, escribe `Terminal` y pulsa **Enter**. En la ventana que se abre escribe `bash` seguido de un espacio (sin pulsar Enter todavía), arrastra el archivo `Jugar-en-Mac` hasta esa ventana y ahora sí pulsa **Enter**.

### Notas para quien ya sabe

- Con git: `git clone https://github.com/elionaz/trotamundos.git`.
- Sin los lanzadores: en una terminal dentro de la carpeta, `node server.js`, y abrir <http://localhost:5173>.
- Otras formas de instalar Node.js: `brew install node` en Mac con [Homebrew](https://brew.sh), o el gestor de paquetes en Linux (por ejemplo `sudo apt install nodejs`). `node -v` confirma que quedó instalado.
- Otro puerto: `PORT=8080 node server.js` (en PowerShell: `$env:PORT=8080; node server.js`).
- Al arrancar, el servidor imprime también la dirección para otros dispositivos de la red local. Se detiene con `Ctrl+C`.

## Duelo (de 2 a 6 personas)

En la pantalla de inicio: pon tu nombre, elige los temas y el nivel, y pulsa **Crear sala**. Las demás personas abren la dirección que aparece (o entran a la app y escriben el código de 4 letras). Cuando estén todas, quien creó la sala pulsa **Empezar partida**.

- De 2 a 6 jugadores por sala. Una vez empezada la partida ya no entra nadie más.
- Temas: uno, varios o todos. Si se eligen varios, las preguntas salen mezcladas y repartidas entre ellos.
- Preguntas por partida: 5, 10 o 15, a elegir al crear la sala. Si los temas elegidos no tienen tantas de ese nivel, la partida sale más corta.
- Las mismas preguntas para todos, a la vez. 30 s por pregunta (60 s en Hard).
- Puntos por rapidez: cada pregunta empieza valiendo 200 puntos y baja de forma continua con el cronómetro hasta 0; el valor se ve en vivo en el marcador. Cada pista usada le quita un 25 %.
- Gana quien sume más puntos. Con más de dos jugadores se ve la tabla de posiciones durante la partida y un podio al final.
- Racha: se cuentan tus victorias o derrotas seguidas en duelos. Ganar es quedar primero en solitario; empatar en el primer puesto la pone a cero. Se guarda en tu navegador, así que continúa aunque crees otra sala o se reinicie el servidor.
- Al terminar se puede pedir revancha; juegan quienes sigan conectados.
- Si alguien se desconecta a media partida, no se le espera: sus preguntas sin responder cuentan como falladas.
- En la copia instalada en tu computadora, si macOS pregunta si `node` puede aceptar conexiones entrantes, hay que permitirlo.

## Duelo desde redes distintas

Lo más fácil es jugar en <https://trotamundos.elionaz.com>: ahí el duelo funciona desde cualquier lugar.

Con la copia instalada en tu computadora, el duelo solo llega a quien esté en tu misma red. Para invitar a alguien de fuera hace falta un túnel como [ngrok](https://ngrok.com) (`ngrok http 5173`, y compartir la dirección `https://….ngrok-free.app` que muestra) o que las dos personas usen [Tailscale](https://tailscale.com). Los túneles rápidos de Cloudflare (`cloudflared`) no sirven: no admiten Server-Sent Events, que es lo que sincroniza el duelo.

## Cómo funciona

Hay ocho temas, que se eligen en la pantalla de inicio, y una **Mezcla de temas** que junta en la misma tanda preguntas de los temas que marques (con su propio récord por nivel). Los niveles, las pistas, los puntos y el duelo funcionan igual en todos.

| Tema | Se muestra | Hay que decir | Pistas |
| --- | --- | --- | --- |
| Banderas (195) | La bandera | El país | Continente, capital, primera letra |
| Tabla periódica (118) | El símbolo | El elemento | Familia, número atómico, primera letra |
| Literatura (117 autores, 328 obras) | El título de una obra | El autor (vale el apellido) | País de origen, otra obra suya, primera letra |
| Estados de México (32, con 3 descripciones cada uno) | Una descripción del estado | El estado | Región, otro dato o la capital, primera letra |
| Cine (98 directores, 283 películas) | El título de una película | Quien la dirigió (vale el apellido) | País de origen, otra película suya, primera letra |
| Deportes (82 deportistas, 187 hazañas) | Una hazaña | El o la deportista (vale el apellido o el apodo) | País, deporte, primera letra |
| Música internacional (101 artistas, 303 canciones) | El título de una canción | El artista o la banda | País, otra canción suya, primera letra |
| Música mexicana (93 artistas, 284 canciones) | El título de una canción | El artista o la banda | Género, otra canción suya, primera letra |

Las preguntas no se repiten hasta haber pasado por todas las del nivel: sale primero lo que menos se ha visto. En literatura, estados, cine, deportes y música, cuando una entrada vuelve a salir lo hace con otra obra, descripción, película, hazaña o canción. Los estados, al ser solo 32, salen todos en los tres niveles.

- **Easy**: banderas muy conocidas, 4 opciones.
- **Medium**: menos conocidas, las 4 opciones son del mismo continente.
- **Hard**: las más difíciles, hay que escribir el nombre, con 3 oportunidades por pregunta (no importan acentos ni mayúsculas, vale en español o en inglés).
- **Pista**: hasta 3 por pregunta — continente, capital y primera letra.
- **Puntos**: acertar sin pistas vale 100; con 1 pista 75, con 2 pistas 50 y con 3 pistas 25. Fallar vale 0. Máximo 500 por tanda.
- **Cronómetro**: con el interruptor de la pantalla de inicio, jugar solo puntúa como un duelo: cada pregunta empieza valiendo 200 puntos y baja de forma continua hasta 0 (30 s en Easy y Medium, 60 s en Hard); cada pista le quita un 25 % y, si se acaba el tiempo, cuenta como fallo. La mejor puntuación con cronómetro se guarda aparte de la normal.
- Teclado: `1`–`4` para elegir, `H` para pista, `Enter` para continuar.
- Interfaz en español o inglés (botón arriba a la derecha). El idioma, el cronómetro y la mejor puntuación (en puntos) por nivel se guardan en el navegador.

## Archivos

- `js/elements.js`, `js/literature.js`, `js/states.js`, `js/cinema.js`, `js/sports.js`, `js/music.js`, `js/musicmx.js` — los otros temas, una línea por entrada (el formato está explicado al principio de cada archivo).
- `js/countries.js` — los 195 países: nombres, capitales, continente y nivel. Para mover un país de nivel se cambia su letra (`e`, `m`, `h`).
- `js/i18n.js` — textos de la interfaz.
- `js/app.js` — lógica del quiz.
- `js/multiplayer.js` y `server.js` — duelo en red: el servidor reparte las banderas y sincroniza las salas.
- `flags/` — banderas SVG (dominio público, de flagcdn.com). `scripts/fetch-flags.sh` las vuelve a descargar si faltan.
