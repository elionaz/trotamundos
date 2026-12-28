// Servidor de Trotamundos: sirve la app y coordina los duelos (de 2 a 6 jugadores por sala).
// Sin dependencias. Arrancar con: node server.js   (PORT=xxxx para cambiar el puerto)
const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");
const { COUNTRIES } = require("./js/countries.js");
const { ELEMENTS } = require("./js/elements.js");
const { LITERATURE } = require("./js/literature.js");
const { CINEMA } = require("./js/cinema.js");
const { SPORTS } = require("./js/sports.js");
const { MUSIC } = require("./js/music.js");
const { MUSICMX } = require("./js/musicmx.js");
const { STATES } = require("./js/states.js");

const TOPICS = { flags: COUNTRIES, elements: ELEMENTS, literature: LITERATURE, states: STATES, cinema: CINEMA, sports: SPORTS, music: MUSIC, musicmx: MUSICMX };

const PORT = Number(process.env.PORT) || 5173;
const ROOT = __dirname;
// Solo se sirven los archivos de la app, nada más del repo.
const STATIC = /^\/(index\.html|css\/[\w-]+\.css|js\/[\w-]+\.js|flags\/[a-z]{2}\.svg)$/;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
};

const ROUND_SIZES = [5, 10, 15]; // preguntas por partida que puede elegir quien crea la sala
const MAX_PLAYERS = 6;
const MIN_PLAYERS = 2;
const QUESTION_MS = { easy: 30000, medium: 30000, hard: 60000 };
const REVEAL_MS = 4000;
const MAX_POINTS = 200;

// Valor de una bandera en un duelo: empieza en 200 y baja de forma continua hasta 0 cuando se
// acaba el tiempo; cada pista usada le quita un 25 %. Misma fórmula que mpValue en js/multiplayer.js.
function questionValue(remainingMs, totalMs, hints) {
  const left = Math.min(1, Math.max(0, remainingMs / totalMs));
  return Math.round(MAX_POINTS * left * (1 - 0.25 * hints));
}
const EMPTY_ROOM_MS = 30000;
const CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";

const rooms = new Map();

// Versión de la app: cambia cuando se edita cualquier archivo del cliente. Las pestañas abiertas
// la comparan con la suya y se recargan solas si quedaron con una versión anterior.
const CLIENT_FILES = ["index.html", "css/styles.css", "js/countries.js", "js/elements.js", "js/literature.js", "js/states.js", "js/cinema.js", "js/sports.js", "js/music.js", "js/musicmx.js", "js/i18n.js", "js/multiplayer.js", "js/app.js"];
function appVersion() {
  return String(Math.max(...CLIENT_FILES.map((f) => fs.statSync(path.join(ROOT, f)).mtimeMs)));
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Temas válidos de los que pide el cliente, sin repetir; si no llega ninguno, banderas.
function cleanTopics(list) {
  const topics = [...new Set(Array.isArray(list) ? list : [list])].filter((t) => Object.hasOwn(TOPICS, t));
  return topics.length ? topics : ["flags"];
}

// Las preguntas se reparten entre los temas de la sala lo más parejo posible y luego se barajan.
// Las opciones salen siempre del mismo tema que la pregunta, con la misma regla que en
// js/app.js: easy mezcla entradas fáciles, medium usa el mismo continente (o familia, región...).
// Si entre los temas elegidos no hay suficientes entradas de ese nivel, la partida sale más corta.
// Para no repetir: sale primero lo que menos se ha visto en la sala (revanchas) y, a igualdad, lo
// que menos ha salido en el servidor desde que arrancó (salas nuevas de la misma gente). Las
// entradas con varios enunciados (obras, descripciones) mandan en v cuál toca.
const inLevel = (c, level) => c.anyLevel || c.tier === level;
const seenAll = new Map();
function buildRound(topics, level, size, seen = new Map()) {
  const order = shuffle(topics);
  const times = (map, t, c) => map.get(`${t}:${c.code}`) || 0;
  const pools = Object.fromEntries(topics.map((t) => [
    t,
    shuffle(TOPICS[t].filter((c) => inLevel(c, level)))
      .sort((a, b) => times(seen, t, b) - times(seen, t, a) || times(seenAll, t, b) - times(seenAll, t, a)),
  ]));
  const picks = [];
  for (let i = 0; picks.length < size && i < size * order.length; i++) {
    const topic = order[i % order.length];
    const item = pools[topic].pop();
    if (item) picks.push({ topic, item });
  }
  return shuffle(picks).map(({ topic, item }) => {
    const key = `${topic}:${item.code}`;
    const v = item.clues ? times(seenAll, topic, item) % item.clues.length : 0;
    seen.set(key, times(seen, topic, item) + 1);
    seenAll.set(key, times(seenAll, topic, item) + 1);
    if (level === "hard") return { topic, code: item.code, v, options: null };
    const pool = TOPICS[topic].filter(
      (c) => c.code !== item.code && (level === "easy" ? inLevel(c, "easy") : c.continent === item.continent)
    );
    const options = shuffle([item, ...shuffle(pool).slice(0, 3)]).map((c) => c.code);
    return { topic, code: item.code, v, options };
  });
}

function newCode() {
  for (;;) {
    let code = "";
    for (let i = 0; i < 4; i++) code += CODE_LETTERS[crypto.randomInt(CODE_LETTERS.length)];
    if (!rooms.has(code)) return code;
  }
}

function cleanName(name) {
  return String(name || "").replace(/\s+/g, " ").trim().slice(0, 20) || "?";
}

// Racha: positiva = victorias seguidas, negativa = derrotas seguidas. Cada jugador trae la suya
// (el navegador la guarda) y el servidor la actualiza al terminar cada duelo.
function cleanStreak(value) {
  const n = Math.trunc(Number(value)) || 0;
  return Math.min(999, Math.max(-999, n));
}

function totalPoints(player) {
  return player.answers.reduce((sum, a) => sum + (a ? a.points : 0), 0);
}

// Gana quien queda primero en solitario; si hay empate en cabeza, los empatados ponen su
// racha a cero. Todos los demás suman una derrota.
function updateStreaks(room) {
  const totals = room.players.map(totalPoints);
  const top = Math.max(...totals);
  const leaders = totals.filter((n) => n === top).length;
  room.players.forEach((p, i) => {
    if (totals[i] < top) p.streak = Math.min(p.streak, 0) - 1;
    else if (leaders === 1) p.streak = Math.max(p.streak, 0) + 1;
    else p.streak = 0;
  });
}

const connected = (room) => room.players.filter((p) => p.stream);

function addPlayer(room, name, streak) {
  const player = {
    id: room.nextId++, // identifica al jugador en los estados que se envían (el token es secreto)
    token: crypto.randomBytes(12).toString("hex"),
    name: cleanName(name),
    streak: cleanStreak(streak),
    stream: null,
    answers: [],
  };
  room.players.push(player);
  return { code: room.code, player: player.token, slot: player.id };
}

function snapshot(room) {
  return {
    version: appVersion(),
    code: room.code,
    topics: room.topics,
    size: room.size,
    level: room.level,
    game: room.game,
    phase: room.phase,
    index: room.index,
    remainingMs: Math.max(0, room.deadline - Date.now()),
    totalMs: QUESTION_MS[room.level],
    round: room.round,
    maxPlayers: MAX_PLAYERS,
    host: (connected(room)[0] || {}).id, // quien puede empezar la partida: el primero que siga conectado
    players: room.players.map((p) => ({ id: p.id, name: p.name, streak: p.streak, connected: !!p.stream, answers: p.answers })),
  };
}

function broadcast(room) {
  const data = `data: ${JSON.stringify(snapshot(room))}\n\n`;
  for (const p of room.players) if (p.stream) p.stream.write(data);
}

function schedule(room, ms, fn) {
  clearTimeout(room.timer);
  room.deadline = Date.now() + ms;
  room.timer = setTimeout(fn, ms);
}

function startGame(room) {
  room.players = connected(room); // quien se fue no juega esta partida
  room.game++;
  room.round = buildRound(room.topics, room.level, room.size, (room.seen ||= new Map()));
  room.index = 0;
  for (const p of room.players) p.answers = [];
  startQuestion(room);
}

function startQuestion(room) {
  room.phase = "question";
  schedule(room, QUESTION_MS[room.level], () => endQuestion(room));
  broadcast(room);
}

function endQuestion(room) {
  for (const p of room.players) {
    if (!p.answers[room.index]) p.answers[room.index] = { correct: false, hints: 0, tries: 0, given: "", points: 0, timeout: true };
  }
  room.phase = "reveal";
  schedule(room, REVEAL_MS, () => {
    if (room.index < room.round.length - 1) {
      room.index++;
      startQuestion(room);
    } else {
      room.phase = "done";
      room.deadline = 0;
      updateStreaks(room);
      broadcast(room);
    }
  });
  broadcast(room);
}

function closeRoomIfEmpty(room) {
  if (room.players.some((p) => p.stream)) return;
  clearTimeout(room.emptyTimer);
  room.emptyTimer = setTimeout(() => {
    if (room.players.some((p) => p.stream)) return;
    clearTimeout(room.timer);
    rooms.delete(room.code);
  }, EMPTY_ROOM_MS);
}

// ---------- HTTP ----------

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 4096) req.destroy();
    });
    req.on("end", () => {
      try {
        const body = JSON.parse(raw || "{}");
        resolve(body && typeof body === "object" ? body : {});
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

function lanUrls() {
  const urls = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list || []) {
      if (net.family === "IPv4" && !net.internal) urls.push(`http://${net.address}:${PORT}`);
    }
  }
  return urls;
}

async function handleApi(req, res, url) {
  const parts = url.pathname.split("/").filter(Boolean); // ["api", ...]

  if (req.method === "GET" && url.pathname === "/api/info") return send(res, 200, { urls: lanUrls(), version: appVersion() });

  if (req.method === "POST" && url.pathname === "/api/rooms") {
    const body = await readBody(req);
    if (!QUESTION_MS[body.level]) return send(res, 400, { error: "level" });
    const room = { code: newCode(), topics: cleanTopics(body.topics), size: ROUND_SIZES.includes(body.size) ? body.size : ROUND_SIZES[0], level: body.level, game: 0, phase: "lobby", index: 0, deadline: 0, round: null, players: [], nextId: 0 };
    rooms.set(room.code, room);
    closeRoomIfEmpty(room); // se borra sola si nadie llega a conectarse
    return send(res, 200, addPlayer(room, body.name, body.streak));
  }

  const room = parts[1] === "rooms" ? rooms.get(String(parts[2] || "").toUpperCase()) : null;
  if (!room) return send(res, 404, { error: "not_found" });
  const action = parts[3];

  if (req.method === "POST" && action === "join") {
    const body = await readBody(req);
    if (room.phase !== "lobby") return send(res, 409, { error: "started" });
    if (room.players.length >= MAX_PLAYERS) return send(res, 409, { error: "full" });
    return send(res, 200, addPlayer(room, body.name, body.streak)); // la partida la empieza el anfitrión
  }

  if (req.method === "GET" && (action === "events" || action === "check")) {
    const player = room.players.find((p) => p.token === url.searchParams.get("player"));
    if (!player) return send(res, 404, { error: "not_found" });
    if (action === "check") return send(res, 200, { slot: player.id });

    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store", Connection: "keep-alive" });
    if (player.stream) player.stream.end();
    player.stream = res;
    const ping = setInterval(() => res.write(": ping\n\n"), 20000);
    req.on("close", () => {
      clearInterval(ping);
      if (player.stream !== res) return;
      player.stream = null;
      broadcast(room);
      closeRoomIfEmpty(room);
    });
    return broadcast(room);
  }

  if (req.method === "POST" && ["answer", "rematch", "start", "leave"].includes(action)) {
    const body = await readBody(req);
    const player = room.players.find((p) => p.token === body.player);
    if (!player) return send(res, 404, { error: "not_found" });
    const enough = connected(room).length >= MIN_PLAYERS;

    if (action === "start") {
      if (room.phase === "lobby" && enough && connected(room)[0] === player) startGame(room);
      return send(res, 200, {});
    }

    if (action === "rematch") {
      if (room.phase === "done" && enough) startGame(room);
      return send(res, 200, {});
    }

    if (action === "leave") {
      // En la sala de espera se libera el sitio; en plena partida basta con que se corte su conexión.
      if (room.phase === "lobby") {
        room.players = room.players.filter((p) => p !== player);
        if (player.stream) player.stream.end();
        player.stream = null;
        broadcast(room);
        closeRoomIfEmpty(room);
      }
      return send(res, 200, {});
    }

    if (room.phase === "question" && body.index === room.index && !player.answers[room.index]) {
      const correct = body.correct === true;
      const hints = Math.min(3, Math.max(0, Math.trunc(Number(body.hints)) || 0));
      player.answers[room.index] = {
        correct,
        points: correct ? questionValue(room.deadline - Date.now(), QUESTION_MS[room.level], hints) : 0,
        hints,
        tries: Math.min(3, Math.max(0, Number(body.tries) || 0)),
        given: String(body.given || "").slice(0, 60),
      };
      if (connected(room).every((p) => p.answers[room.index])) endQuestion(room); // no se espera a quien se fue
      else broadcast(room);
    }
    return send(res, 200, {});
  }

  send(res, 404, { error: "not_found" });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  // Registro de visitas desde otros equipos, para diagnosticar problemas de conexión.
  const from = (req.socket.remoteAddress || "").replace("::ffff:", "");
  if (from !== "127.0.0.1" && from !== "::1" && !/^\/(flags|api\/rooms\/\w+\/(events|answer))/.test(url.pathname)) {
    res.on("finish", () => console.log(`${new Date().toLocaleTimeString()} ${from} ${req.method} ${url.pathname} ${res.statusCode}`));
  }
  if (url.pathname.startsWith("/api/")) {
    handleApi(req, res, url).catch(() => send(res, 500, { error: "server" }));
    return;
  }
  const pathname = url.pathname === "/" ? "/index.html" : url.pathname;
  const head = req.method === "HEAD";
  if ((req.method !== "GET" && !head) || !STATIC.test(pathname)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("No encontrado");
  }
  fs.readFile(path.join(ROOT, pathname), (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("No encontrado");
    }
    // La página pide sus estilos y scripts con la versión en la dirección (styles.css?v=...). Así,
    // aunque un intermediario (p. ej. Cloudflare) deje esos archivos en caché durante horas, cada
    // versión nueva tiene una dirección nueva y nadie se queda viendo la anterior.
    if (pathname === "/index.html") {
      data = Buffer.from(data.toString("utf8").replace(/\b(href|src)="((?:css|js)\/[\w.-]+)"/g, `$1="$2?v=${appVersion()}"`));
    }
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(pathname)],
      "Content-Length": data.length,
      "Cache-Control": "no-cache",
    });
    res.end(head ? undefined : data);
  });
});

// Diagnóstico: conexiones de otros equipos, y las que no hablan HTTP (p. ej. un navegador probando https).
const remote = (socket) => (socket.remoteAddress || "").replace("::ffff:", "");
server.on("connection", (socket) => {
  if (remote(socket) !== "127.0.0.1") console.log(`${new Date().toLocaleTimeString()} ${remote(socket)} conexión abierta`);
});
server.on("clientError", (err, socket) => {
  // ECONNRESET es el navegador cerrando una conexión que ya no usa: no es un problema.
  if (err.code !== "ECONNRESET") {
    console.log(`${new Date().toLocaleTimeString()} ${remote(socket)} petición no válida (${err.code}): ¿está usando https://?`);
  }
  socket.destroy();
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Trotamundos en http://localhost:${PORT}`);
  for (const url of lanUrls()) console.log(`En tu red local:  ${url}`);
});
